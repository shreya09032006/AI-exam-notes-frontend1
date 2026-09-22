import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import html2pdf from 'html2pdf.js';
import { useAppStore } from '../store/useAppStore';
import { ChartRenderer } from '../components/ChartRenderer';
import api from '../api/axiosInstance';
import {
  FileSearch,
  Upload,
  X,
  Loader2,
  Sparkles,
  TrendingUp,
  Target,
  HelpCircle,
  Trash2,
  ChevronRight,
  Download,
  ListChecks,
} from 'lucide-react';
 
const LIKELIHOOD_STYLES = {
  High: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  Medium: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  Low: 'bg-surface-container-high text-on-surface-variant border-outline-variant/30',
};
 
export const PastPapersPage = () => {
  const { user, setCredits } = useAppStore();
  const fileInputRef = useRef(null);
 
  const [subject, setSubject] = useState('');
  const [files, setFiles] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState(null);
  const [result, setResult] = useState(null);
 
  const [pastAnalyses, setPastAnalyses] = useState([]);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const resultsRef = useRef(null);
 
  const handleDownloadPdf = async () => {
    if (!resultsRef.current || downloadingPdf) return;
    setDownloadingPdf(true);
 
    const filename = `${result.subject} - Past Paper Analysis`.replace(/[^a-z0-9 \-_]/gi, '').slice(0, 80) + '.pdf';
 
    try {
      await html2pdf()
        .set({
          margin: 10,
          filename,
          image: { type: 'jpeg', quality: 0.95 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          pagebreak: { mode: ['css', 'legacy'] },
        })
        .from(resultsRef.current)
        .save();
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      setDownloadingPdf(false);
    }
  };
  const [loadingHistory, setLoadingHistory] = useState(true);
 
  React.useEffect(() => {
    const loadHistory = async () => {
      try {
        const { data } = await api.get('/pastpapers');
        setPastAnalyses(data.analyses);
      } catch (err) {
        console.error('Failed to load past analyses:', err);
      } finally {
        setLoadingHistory(false);
      }
    };
    loadHistory();
  }, []);
 
  const handleFileSelect = (e) => {
    const selected = Array.from(e.target.files || []);
    const combined = [...files, ...selected].slice(0, 3);
    setFiles(combined);
    e.target.value = ''; // allow re-selecting the same file if removed
  };
 
  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };
 
  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!subject.trim() || files.length === 0) return;
 
    if ((user?.credits ?? 0) < 2) {
      setAnalyzeError('This analysis costs 2 credits - please top up in Pricing.');
      return;
    }
 
    setAnalyzeError(null);
    setIsAnalyzing(true);
 
    const formData = new FormData();
    formData.append('subject', subject);
    files.forEach((file) => formData.append('papers', file));
 
    try {
      const { data } = await api.post('/pastpapers/analyze', formData, {
        headers: { 'Content-Type': undefined }, // let the browser set the correct multipart boundary itself
      });
      setResult(data.analysis);
      setCredits(data.creditsRemaining);
      setPastAnalyses((prev) => [data.analysis, ...prev]);
      setFiles([]);
    } catch (err) {
      setAnalyzeError(err?.response?.data?.message || 'Analysis failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };
 
  const handleDeleteAnalysis = async (id) => {
    const prev = pastAnalyses;
    setPastAnalyses((p) => p.filter((a) => a.id !== id));
    try {
      await api.delete(`/pastpapers/${id}`);
    } catch (err) {
      setPastAnalyses(prev);
    }
  };
 
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      {/* Header Banner */}
      <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-sm space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
          <FileSearch className="w-4 h-4" />
          <span className="text-xs font-extrabold uppercase tracking-wider">
            Exam Pattern Intelligence
          </span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
          Previous Year Paper Analyzer
        </h1>
        <p className="text-xs text-on-surface-variant font-medium">
          Upload 1-3 previous year question papers and let AI find recurring topics, predict likely questions, and tell you exactly what to prioritize.
        </p>
      </div>
 
      {/* Upload Form */}
      <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-sm space-y-5">
        <form onSubmit={handleAnalyze} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-on-surface">Subject</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Organic Chemistry"
              className="w-full h-11 px-4 bg-surface-container-low border border-outline-variant/50 focus:border-primary text-on-surface text-xs font-medium rounded-2xl outline-none transition-all"
            />
          </div>
 
          <div className="space-y-2">
            <label className="text-xs font-bold text-on-surface">Question Papers (PDF, up to 3)</label>
 
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />
 
            {files.length < 3 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-6 rounded-2xl border-2 border-dashed border-outline-variant/50 hover:border-primary/50 hover:bg-primary/5 transition-all flex flex-col items-center gap-2 text-on-surface-variant"
              >
                <Upload className="w-6 h-6" />
                <span className="text-xs font-bold">Click to upload PDF papers</span>
                <span className="text-[10px]">{files.length}/3 selected</span>
              </button>
            )}
 
            {files.length > 0 && (
              <div className="space-y-2">
                {files.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between px-4 py-2.5 bg-surface-container-low rounded-2xl border border-outline-variant/30"
                  >
                    <span className="text-xs font-medium text-on-surface truncate">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="p-1 rounded-lg text-on-surface-variant hover:text-rose-500 hover:bg-rose-500/10 transition-colors shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
 
          {analyzeError && (
            <div className="text-xs font-bold text-rose-600 bg-rose-500/10 border border-rose-500/20 rounded-2xl p-3">
              {analyzeError}
            </div>
          )}
 
          <motion.button
            whileHover={{ scale: isAnalyzing ? 1 : 1.01 }}
            whileTap={{ scale: isAnalyzing ? 1 : 0.99 }}
            type="submit"
            disabled={isAnalyzing || !subject.trim() || files.length === 0}
            className="w-full h-12 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 transition-all disabled:opacity-50"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing patterns...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Analyze Papers (2 Credits)</span>
              </>
            )}
          </motion.button>
        </form>
      </div>
 
      {/* Results */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-end">
              <motion.button
                whileHover={{ scale: downloadingPdf ? 1 : 1.03 }}
                whileTap={{ scale: downloadingPdf ? 1 : 0.97 }}
                onClick={handleDownloadPdf}
                disabled={downloadingPdf}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-lowest border border-outline-variant/40 text-on-surface-variant hover:text-on-surface text-xs font-bold shadow-xs transition-all disabled:opacity-60"
              >
                {downloadingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                <span>{downloadingPdf ? 'Preparing PDF...' : 'Download as PDF'}</span>
              </motion.button>
            </div>
 
            {/* Everything inside this wrapper is captured into the PDF */}
            <div ref={resultsRef} className="space-y-6">
 
            {/* Insights Banner */}
            <div className="bg-primary/5 border border-primary/20 rounded-4xl p-6 flex items-start gap-3">
              <div className="w-9 h-9 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-on-surface mb-1">Pattern Insights</h3>
                <p className="text-xs text-on-surface-variant font-medium leading-relaxed">{result.insights}</p>
              </div>
            </div>
 
            {/* Detected Mark Structure */}
            {result.markStructure?.length > 0 && (
              <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-sm space-y-4">
                <h3 className="font-display text-sm font-extrabold text-on-surface uppercase tracking-wider flex items-center gap-2">
                  <ListChecks className="w-4 h-4 text-sky-500" />
                  Detected Exam Structure
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {result.markStructure.map((s, idx) => (
                    <div key={idx} className="bg-sky-500/5 border border-sky-500/20 rounded-2xl p-4 text-center">
                      <p className="font-display text-2xl font-extrabold text-sky-600 dark:text-sky-400">{s.marksPerQuestion}</p>
                      <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mt-0.5">Marks Each</p>
                      <p className="text-[11px] text-on-surface font-bold mt-1.5">{s.section}</p>
                      <p className="text-[10px] text-on-surface-variant">~{s.questionCount} questions</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
 
            {/* High Yield Topics */}
            <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-sm space-y-4">
              <h3 className="font-display text-sm font-extrabold text-on-surface uppercase tracking-wider flex items-center gap-2">
                <Target className="w-4 h-4 text-rose-500" />
                High-Yield Topics to Prioritize
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {result.highYieldTopics.map((topic, idx) => (
                  <Link
                    key={idx}
                    to={`/generate?topic=${encodeURIComponent(topic)}&subject=${encodeURIComponent(result.subject)}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs font-bold border border-rose-500/20 hover:bg-rose-500/20 transition-all"
                  >
                    <span>{topic}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                ))}
              </div>
              <p className="text-[11px] text-on-surface-variant font-medium">Click a topic to generate exam notes for it directly.</p>
            </div>
 
            {/* Topic Frequency Chart */}
            <ChartRenderer
              type="bar"
              title={`Topic Frequency Across ${result.papersAnalyzed} Papers`}
              data={result.topicFrequency.map((t) => ({ name: t.topic, value: t.percentage }))}
              hideXAxisLabels
            />
 
            {/* Exact values table - the chart above can skip x-axis labels when
                there are many topics, so this guarantees every topic's precise
                percentage is unambiguously readable. */}
            <div className="bg-surface-container-lowest p-6 rounded-4xl border border-outline-variant/40 shadow-sm">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-outline-variant/30 text-on-surface-variant font-extrabold uppercase text-[10px] tracking-wider">
                    <th className="pb-2">Topic</th>
                    <th className="pb-2 text-right">Appeared In</th>
                    <th className="pb-2 text-right">Frequency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20">
                  {result.topicFrequency.map((t, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 font-bold text-on-surface">{t.topic}</td>
                      <td className="py-2.5 text-right text-on-surface-variant">{t.count}/{result.papersAnalyzed} papers</td>
                      <td className="py-2.5 text-right font-extrabold text-primary">{t.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
 
            {/* Predicted Questions - grouped by mark value */}
            <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-sm space-y-5">
              <h3 className="font-display text-sm font-extrabold text-on-surface uppercase tracking-wider flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-primary" />
                Predicted Questions
              </h3>
 
              {(() => {
                // Group questions by their mark value so the UI reads like a real
                // exam paper (all 2-mark questions together, then 4-mark, etc.)
                const groups = new Map();
                result.predictedQuestions.forEach((q) => {
                  const key = q.marks !== null && q.marks !== undefined ? q.marks : 'General';
                  if (!groups.has(key)) groups.set(key, []);
                  groups.get(key).push(q);
                });
                const sortedKeys = Array.from(groups.keys()).sort((a, b) => {
                  if (a === 'General') return 1;
                  if (b === 'General') return -1;
                  return a - b;
                });
 
                return sortedKeys.map((markKey) => (
                  <div key={markKey} className="space-y-3">
                    <h4 className="text-xs font-extrabold text-sky-600 dark:text-sky-400 flex items-center gap-2">
                      {markKey === 'General' ? (
                        <span>General Questions</span>
                      ) : (
                        <span>{markKey}-Mark Questions {groups.get(markKey)[0]?.section && `· ${groups.get(markKey)[0].section}`}</span>
                      )}
                    </h4>
                    {groups.get(markKey).map((q, idx) => (
                      <div key={idx} className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30 space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-xs font-bold text-on-surface flex-1">{q.question}</p>
                          <span className={`shrink-0 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${LIKELIHOOD_STYLES[q.likelihood]}`}>
                            {q.likelihood}
                          </span>
                        </div>
                        {q.basedOnTopics?.length > 0 && (
                          <p className="text-[11px] text-on-surface-variant font-medium">
                            Based on: {q.basedOnTopics.join(', ')}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ));
              })()}
            </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
 
      {/* Past Analyses History */}
      {!loadingHistory && pastAnalyses.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-display text-base font-bold text-on-surface">Past Analyses</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {pastAnalyses.map((a) => (
              <div
                key={a.id}
                className="group bg-surface-container-lowest border border-outline-variant/40 rounded-3xl p-5 shadow-sm hover:shadow-card-hover transition-all cursor-pointer"
                onClick={() => setResult(a)}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                    {a.papersAnalyzed} papers
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteAnalysis(a.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-xl text-on-surface-variant hover:text-rose-500 hover:bg-rose-500/10 transition-all shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <h3 className="font-display text-sm font-bold text-on-surface mt-2.5">{a.subject}</h3>
                <p className="text-[11px] text-on-surface-variant font-medium mt-1">{a.createdAt}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
 