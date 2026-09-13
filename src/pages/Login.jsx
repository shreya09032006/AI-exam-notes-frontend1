import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import { Zap, Mail, Lock, User, ArrowRight, Sparkles, LogIn, UserPlus, Loader2 } from 'lucide-react';
 
export const Login = () => {
  const [tab, setTab] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const googleButtonRef = useRef(null);
 
  const { login, signup, loginWithGoogle } = useAppStore();
  const navigate = useNavigate();
 
  const handleGoogleResponse = async (response) => {
    setFormError(null);
    const result = await loginWithGoogle(response.credential);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setFormError(result.message);
    }
  };
 
  // Initialize Google Identity Services once the script (loaded in index.html)
  // is ready, and render its official button into our placeholder div.
  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) return;
 
    const tryInit = () => {
      if (window.google && googleButtonRef.current) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleGoogleResponse,
        });
        window.google.accounts.id.renderButton(googleButtonRef.current, {
          theme: 'outline',
          size: 'large',
          width: 360,
          text: 'continue_with',
        });
      } else {
        setTimeout(tryInit, 200); // script may still be loading
      }
    };
    tryInit();
  }, []);
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
 
    const result = tab === 'signup'
      ? await signup({ name: fullName, email, password })
      : await login({ email, password });
 
    setSubmitting(false);
 
    if (result.success) {
      navigate('/dashboard');
    } else {
      setFormError(result.message);
    }
  };
 
  return (
    <div className="min-h-screen bg-surface flex flex-col justify-center items-center p-4 relative overflow-hidden selection:bg-primary/20 selection:text-primary">
      {/* Background Ambient Glowing Meshes & Dot Grid */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[550px] bg-gradient-to-tr from-primary/20 via-violet-500/15 to-sky-500/20 blur-3xl pointer-events-none rounded-full -z-10 opacity-70"></div>
      <div className="absolute top-1/3 -left-20 w-80 h-80 bg-sky-500/15 blur-3xl pointer-events-none rounded-full -z-10"></div>
      <div className="absolute bottom-10 -right-20 w-96 h-96 bg-primary/20 blur-3xl pointer-events-none rounded-full -z-10"></div>
 
      {/* Auth Card Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md bg-surface-container-lowest border border-outline-variant/40 shadow-2xl rounded-4xl p-8 sm:p-10 relative backdrop-blur-md"
      >
        {/* Header Section */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 mb-3 rounded-2xl bg-gradient-to-tr from-primary to-primary-dark flex items-center justify-center text-white shadow-glow-sm">
            <Zap className="w-7 h-7 fill-white" />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary mb-2 border border-primary/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="text-[10px] font-extrabold uppercase tracking-wider">
              AI Study Workspace
            </span>
          </div>
          <h1 className="font-display text-2xl font-bold text-on-surface">
            {tab === 'login' ? 'Welcome to ExamNotes AI' : 'Create Your Account'}
          </h1>
          <p className="text-xs text-on-surface-variant mt-1.5 font-medium">
            {tab === 'login'
              ? 'Log in to access your notes library and AI credits'
              : 'Start generating exam summaries and quizzes in seconds'}
          </p>
        </div>
 
        {/* Segmented Tab Switch */}
        <div className="grid grid-cols-2 p-1 bg-surface-container-low rounded-2xl mb-6 border border-outline-variant/30 relative">
          <button
            type="button"
            onClick={() => setTab('login')}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all relative z-10 ${
              tab === 'login'
                ? 'text-on-surface shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {tab === 'login' && (
              <motion.div
                layoutId="activeTabBg"
                className="absolute inset-0 bg-surface-container-lowest rounded-xl shadow-xs -z-10"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <LogIn className="w-3.5 h-3.5" />
            <span>Log In</span>
          </button>
 
          <button
            type="button"
            onClick={() => setTab('signup')}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all relative z-10 ${
              tab === 'signup'
                ? 'text-on-surface shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {tab === 'signup' && (
              <motion.div
                layoutId="activeTabBg"
                className="absolute inset-0 bg-surface-container-lowest rounded-xl shadow-xs -z-10"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <UserPlus className="w-3.5 h-3.5" />
            <span>Sign Up</span>
          </button>
        </div>
 
        {/* Real Google Sign-In button, rendered by Google's own script into this container */}
        <div className="flex justify-center">
          <div ref={googleButtonRef}></div>
        </div>
 
        {/* Divider */}
        <div className="relative my-6 flex items-center justify-center">
          <div className="w-full h-px bg-outline-variant/30"></div>
          <span className="absolute bg-surface-container-lowest px-3 text-[10px] uppercase font-extrabold text-on-surface-variant">
            Or continue with email
          </span>
        </div>
 
        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'signup' && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-on-surface">Full Name</label>
              <div className="relative flex items-center">
                <div className="w-6 h-6 rounded-lg bg-surface-container-high flex items-center justify-center absolute left-3 text-outline">
                  <User className="w-3.5 h-3.5" />
                </div>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Sarah Chen"
                  className="w-full h-11 pl-11 pr-3.5 bg-surface-container-low border border-outline-variant/50 focus:border-primary focus:bg-surface-container-lowest text-on-surface text-xs font-medium rounded-2xl outline-none transition-all shadow-inner"
                />
              </div>
            </div>
          )}
 
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-on-surface">Email Address</label>
            <div className="relative flex items-center">
              <div className="w-6 h-6 rounded-lg bg-surface-container-high flex items-center justify-center absolute left-3 text-outline">
                <Mail className="w-3.5 h-3.5" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
                className="w-full h-11 pl-11 pr-3.5 bg-surface-container-low border border-outline-variant/50 focus:border-primary focus:bg-surface-container-lowest text-on-surface text-xs font-medium rounded-2xl outline-none transition-all shadow-inner"
              />
            </div>
          </div>
 
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-on-surface">Password</label>
              {tab === 'login' && (
                <button type="button" className="text-[11px] font-bold text-primary hover:underline">
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative flex items-center">
              <div className="w-6 h-6 rounded-lg bg-surface-container-high flex items-center justify-center absolute left-3 text-outline">
                <Lock className="w-3.5 h-3.5" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full h-11 pl-11 pr-3.5 bg-surface-container-low border border-outline-variant/50 focus:border-primary focus:bg-surface-container-lowest text-on-surface text-xs font-medium rounded-2xl outline-none transition-all shadow-inner"
              />
            </div>
          </div>
 
          {formError && (
            <div className="text-xs font-bold text-rose-600 bg-rose-500/10 border border-rose-500/20 rounded-2xl p-3 text-center">
              {formError}
            </div>
          )}
 
          <motion.button
            whileHover={{ scale: submitting ? 1 : 1.02 }}
            whileTap={{ scale: submitting ? 1 : 0.98 }}
            type="submit"
            disabled={submitting}
            className="w-full h-12 mt-3 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary-dark text-white rounded-2xl font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-primary/25 transition-all disabled:opacity-70"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>{tab === 'login' ? 'Sign In to Workspace' : 'Create Free Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
};
 