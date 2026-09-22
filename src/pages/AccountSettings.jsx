import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import html2pdf from 'html2pdf.js';
import { useAppStore } from '../store/useAppStore';
import { ThemePicker } from '../components/ThemePicker';
import api from '../api/axiosInstance';
import { User, Mail, School, BookOpen, CreditCard, Sparkles, Download, Check, Save, AlertTriangle, Trash2, Loader2, Zap } from 'lucide-react';
 
const PLAN_DISPLAY = {
  free: { name: 'Free Trial', credits: '5 Credits / month' },
  pro: { name: 'Fall Semester Pass (Pro)', credits: '25 Credits / month' },
  unlimited: { name: 'University Unlimited', credits: 'Unlimited Credits' },
};
 
export const AccountSettings = () => {
  const { user, updateProfileLocal, clearAllHistory } = useAppStore();
 
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [university, setUniversity] = useState(user?.university || '');
  const [major, setMajor] = useState(user?.major || '');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [clearError, setClearError] = useState(null);
  const [clearedSuccess, setClearedSuccess] = useState(false);
 
  const [billingHistory, setBillingHistory] = useState([]);
  const [billingLoading, setBillingLoading] = useState(true);
 
  useEffect(() => {
    const loadBillingHistory = async () => {
      try {
        const { data } = await api.get('/payments/history');
        setBillingHistory(data.history);
      } catch (err) {
        console.error('Failed to load billing history:', err);
      } finally {
        setBillingLoading(false);
      }
    };
    loadBillingHistory();
  }, []);
 
  const currentPlan = PLAN_DISPLAY[user?.subscriptionPlan] || PLAN_DISPLAY.free;
 
  const handleDownloadReceipt = (invoice) => {
    const receiptHtml = `
      <div style="font-family: Inter, sans-serif; padding: 40px; max-width: 500px; color: #1a1a2e;">
        <h1 style="font-size: 20px; margin-bottom: 4px;">ExamNotes AI</h1>
        <p style="font-size: 12px; color: #666; margin-top: 0;">Payment Receipt</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
        <table style="width: 100%; font-size: 13px; line-height: 2;">
          <tr><td style="color: #666;">Receipt ID</td><td style="text-align: right; font-weight: bold;">${invoice.id}</td></tr>
          <tr><td style="color: #666;">Date</td><td style="text-align: right;">${invoice.date}</td></tr>
          <tr><td style="color: #666;">Plan / Item</td><td style="text-align: right; font-weight: bold;">${invoice.plan}</td></tr>
          <tr><td style="color: #666;">Credits Granted</td><td style="text-align: right;">${invoice.creditsGranted}</td></tr>
          <tr><td style="color: #666;">Status</td><td style="text-align: right; color: #16a34a; font-weight: bold;">${invoice.status}</td></tr>
        </table>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
        <table style="width: 100%; font-size: 16px;">
          <tr><td style="font-weight: bold;">Total Paid</td><td style="text-align: right; font-weight: bold;">${invoice.amount}</td></tr>
        </table>
        <p style="font-size: 10px; color: #999; margin-top: 30px;">This is a test-mode receipt generated via Razorpay for demonstration purposes.</p>
      </div>
    `;
 
    const container = document.createElement('div');
    container.innerHTML = receiptHtml;
    document.body.appendChild(container);
 
    html2pdf()
      .set({ margin: 0, filename: `receipt-${invoice.id}.pdf`, jsPDF: { unit: 'mm', format: 'a5', orientation: 'portrait' } })
      .from(container)
      .save()
      .then(() => document.body.removeChild(container));
  };
 
  const handleClearHistory = async () => {
    const confirmed = window.confirm(
      'This will permanently delete ALL your generated notes, quizzes, and flashcard decks. Your account, credits, and plan stay untouched. This cannot be undone. Continue?'
    );
    if (!confirmed) return;
 
    setClearError(null);
    setIsClearing(true);
    const result = await clearAllHistory();
    setIsClearing(false);
 
    if (result.success) {
      setClearedSuccess(true);
      setTimeout(() => setClearedSuccess(false), 3000);
    } else {
      setClearError(result.message);
    }
  };
 
  const handleSaveProfile = (e) => {
    e.preventDefault();
    // NOTE: this only updates the local session (no backend profile-update
    // endpoint yet) - email/name changes won't persist across a fresh login.
    updateProfileLocal({ name, email, university, major });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };
 
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      {/* Header Banner */}
      <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-sm space-y-2">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary">
          User Settings & Preferences
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-on-surface">Account & Profile Settings</h1>
        <p className="text-xs text-on-surface-variant font-medium">
          Manage your personal details, active subscription, billing history, and theme settings.
        </p>
      </div>
 
      {/* Appearance & Theme Section */}
      <div className="space-y-4">
        <h2 className="font-display text-base font-bold text-on-surface">Appearance & Theme System</h2>
        <ThemePicker compact={false} />
      </div>
 
      {/* Profile Form */}
      <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-sm space-y-6">
        <h2 className="font-display text-base font-bold text-on-surface">Student Profile Details</h2>
 
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-on-surface">Full Name</label>
              <div className="relative flex items-center">
                <div className="w-6 h-6 rounded-lg bg-surface-container-high flex items-center justify-center absolute left-3.5 text-outline">
                  <User className="w-3.5 h-3.5" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 pl-11 pr-3.5 bg-surface-container-low border border-outline-variant/50 focus:border-primary text-on-surface text-xs font-medium rounded-2xl outline-none"
                />
              </div>
            </div>
 
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-on-surface">Email Address</label>
              <div className="relative flex items-center">
                <div className="w-6 h-6 rounded-lg bg-surface-container-high flex items-center justify-center absolute left-3.5 text-outline">
                  <Mail className="w-3.5 h-3.5" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 pl-11 pr-3.5 bg-surface-container-low border border-outline-variant/50 focus:border-primary text-on-surface text-xs font-medium rounded-2xl outline-none"
                />
              </div>
            </div>
          </div>
 
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-on-surface">University / Institution</label>
              <div className="relative flex items-center">
                <div className="w-6 h-6 rounded-lg bg-surface-container-high flex items-center justify-center absolute left-3.5 text-outline">
                  <School className="w-3.5 h-3.5" />
                </div>
                <input
                  type="text"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="w-full h-11 pl-11 pr-3.5 bg-surface-container-low border border-outline-variant/50 focus:border-primary text-on-surface text-xs font-medium rounded-2xl outline-none"
                />
              </div>
            </div>
 
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-on-surface">Major / Field of Study</label>
              <div className="relative flex items-center">
                <div className="w-6 h-6 rounded-lg bg-surface-container-high flex items-center justify-center absolute left-3.5 text-outline">
                  <BookOpen className="w-3.5 h-3.5" />
                </div>
                <input
                  type="text"
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  className="w-full h-11 pl-11 pr-3.5 bg-surface-container-low border border-outline-variant/50 focus:border-primary text-on-surface text-xs font-medium rounded-2xl outline-none"
                />
              </div>
            </div>
          </div>
 
          <div className="pt-3 flex items-center justify-between">
            {savedSuccess ? (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <Check className="w-4 h-4" /> Profile saved successfully!
              </span>
            ) : <div></div>}
 
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="px-6 py-3 rounded-2xl bg-primary hover:bg-primary-dark text-white text-xs font-bold shadow-md shadow-primary/20 flex items-center gap-2 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Save Profile</span>
            </motion.button>
          </div>
        </form>
      </div>
 
      {/* Current Plan Summary */}
      <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant">Current Plan</p>
            <h3 className="font-display text-lg font-bold text-on-surface">{currentPlan.name}</h3>
            <p className="text-xs text-on-surface-variant font-medium">{currentPlan.credits} • {user?.credits ?? 0} credits remaining</p>
          </div>
        </div>
        <Link
          to="/pricing"
          className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-primary hover:bg-primary-dark text-white text-xs font-bold shadow-sm transition-all"
        >
          <Sparkles className="w-4 h-4" />
          <span>{user?.subscriptionPlan === 'unlimited' ? 'Manage Plan' : 'Upgrade Plan'}</span>
        </Link>
      </div>
 
      {/* Billing History Table */}
      <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-sm space-y-5">
        <h2 className="font-display text-base font-bold text-on-surface">Billing History & Invoices</h2>
 
        {billingLoading ? (
          <div className="py-8 text-center text-xs text-on-surface-variant font-medium">Loading billing history...</div>
        ) : billingHistory.length === 0 ? (
          <div className="py-8 text-center text-xs text-on-surface-variant font-medium">
            No purchases yet. Your billing history will appear here after your first upgrade.
          </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-outline-variant/30 text-on-surface-variant font-extrabold uppercase text-[10px] tracking-wider">
                <th className="pb-3">Invoice ID</th>
                <th className="pb-3">Date</th>
                <th className="pb-3">Plan / Item</th>
                <th className="pb-3">Amount</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {billingHistory.map((inv) => (
                <tr key={inv.id} className="hover:bg-surface-container-low transition-colors font-medium">
                  <td className="py-4 font-mono text-on-surface font-bold text-[11px]">{inv.id.slice(-12)}</td>
                  <td className="py-4 text-on-surface-variant">{inv.date}</td>
                  <td className="py-4 font-bold text-on-surface">{inv.plan}</td>
                  <td className="py-4 font-extrabold text-on-surface">{inv.amount}</td>
 
                  <td className="py-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <button
                      onClick={() => handleDownloadReceipt(inv)}
                      className="p-2 rounded-xl hover:bg-surface-container-high text-on-surface-variant hover:text-primary transition-colors"
                      title="Download PDF Receipt"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </div>
 
      {/* Danger Zone */}
      <div className="bg-rose-500/5 border border-rose-500/20 rounded-4xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-rose-700 dark:text-rose-300">Danger Zone</h3>
            <p className="text-[11px] text-on-surface-variant font-medium">Destructive actions - proceed with caution</p>
          </div>
        </div>
 
        <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-on-surface">Clear All History</p>
            <p className="text-[11px] text-on-surface-variant font-medium mt-0.5">
              Permanently deletes every note, quiz, and flashcard deck. Your account, credits, and plan are unaffected.
            </p>
          </div>
          <button
            onClick={handleClearHistory}
            disabled={isClearing}
            className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm transition-all disabled:opacity-60"
          >
            {isClearing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            <span>{isClearing ? 'Clearing...' : 'Clear All History'}</span>
          </button>
        </div>
 
        {clearedSuccess && (
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-3">
            <Check className="w-4 h-4" />
            <span>All history cleared successfully.</span>
          </div>
        )}
        {clearError && (
          <div className="text-xs font-bold text-rose-600 bg-rose-500/10 border border-rose-500/20 rounded-2xl p-3">
            {clearError}
          </div>
        )}
      </div>
    </div>
  );
};
 