import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Sparkles, Zap, ShieldCheck, Loader2, CheckCircle2 } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import api from '../api/axiosInstance';
 
export const Pricing = () => {
  const navigate = useNavigate();
  const { user, applyPurchase } = useAppStore();
 
  const [processingPlanId, setProcessingPlanId] = useState(null);
  const [paymentError, setPaymentError] = useState(null);
  const [successPlan, setSuccessPlan] = useState(null); // holds the plan just purchased, for the success modal
 
  const plans = [
    {
      id: 'free',
      name: 'Free Trial',
      price: '₹0',
      period: 'forever',
      credits: '5 Credits / mo',
      badge: 'Starter',
      popular: false,
      features: [
        '5 AI Exam Note Syntheses / month',
        'Standard bullet summaries',
        'Basic Recharts data graphs',
        'Community library access',
      ],
    },
    {
      id: 'pro',
      name: 'Fall Semester Pass (Pro)',
      price: '₹29',
      period: 'per semester',
      credits: '25 Credits / mo',
      badge: 'Most Popular',
      popular: true,
      features: [
        '25 High-Yield Note Syntheses / month',
        'Interactive Mermaid.js decision trees',
        'Unlimited Quiz & Flashcard generation',
        'Revision Cram Mode toggle',
        'Export to PDF & Markdown',
        'Priority AI model execution',
      ],
    },
    {
      id: 'unlimited',
      name: 'University Unlimited',
      price: '₹49',
      period: 'per year',
      credits: 'Unlimited Credits',
      badge: 'Maximum Yield',
      popular: false,
      features: [
        'Unlimited Note & Quiz Syntheses',
        'Full custom subject syllabus parsing',
        'All accent themes & dark mode customization',
        'Shared study group collaboration',
        '1-on-1 AI Tutor assistance',
        '24/7 Priority support',
      ],
    },
  ];
 
  const handleSelectPlan = async (plan) => {
    setPaymentError(null);
 
    if (plan.id === 'free') {
      navigate('/dashboard');
      return;
    }
 
    if (typeof window.Razorpay === 'undefined') {
      setPaymentError('Payment SDK failed to load. Please check your connection and try again.');
      return;
    }
 
    setProcessingPlanId(plan.id);
 
    try {
      // Ask our backend to create a Razorpay order for this plan
      const { data } = await api.post('/payments/create-order', { planId: plan.id });
 
      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'ExamNotes AI',
        description: data.planName,
        order_id: data.orderId,
        prefill: {
          name: user?.name,
          email: user?.email,
        },
        theme: { color: '#6366f1' },
        handler: async (response) => {
          // Razorpay calls this after the user completes payment in the modal
          try {
            const verifyRes = await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            applyPurchase(verifyRes.data.creditsRemaining, verifyRes.data.subscriptionPlan);
            setSuccessPlan(plan);
          } catch (err) {
            setPaymentError(
              err?.response?.data?.message ||
                'Payment succeeded but verification failed. Please contact support before retrying.'
            );
          } finally {
            setProcessingPlanId(null);
          }
        },
        modal: {
          ondismiss: () => setProcessingPlanId(null), // user closed the modal without paying
        },
      };
 
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setPaymentError(err?.response?.data?.message || 'Could not start checkout. Please try again.');
      setProcessingPlanId(null);
    }
  };
 
  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-20 relative">
      {/* Background Ambient Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/10 blur-3xl pointer-events-none rounded-full -z-10"></div>
 
      {/* Header Banner */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
          <Sparkles className="w-4 h-4" />
          <span className="text-xs font-extrabold uppercase tracking-wider">
            Academic Pricing & Credit Plans
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
          Supercharge Your Exam Preparation
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant font-medium">
          Simple transparent pricing for university students. Upgrade anytime for instant credit reload.
        </p>
      </div>
 
      {paymentError && (
        <div className="max-w-xl mx-auto text-xs font-bold text-rose-600 bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 text-center">
          {paymentError}
        </div>
      )}
 
      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((p) => (
          <motion.div
            key={p.id}
            whileHover={{ y: -6, scale: 1.01 }}
            className={`bg-surface-container-lowest rounded-4xl p-8 border transition-all flex flex-col justify-between relative ${
              p.popular
                ? 'border-primary shadow-2xl ring-2 ring-primary/20 scale-[1.02]'
                : 'border-outline-variant/40 shadow-sm hover:border-outline'
            }`}
          >
            {p.popular && (
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-primary to-primary-dark text-white text-[10px] font-extrabold uppercase px-4 py-1.5 rounded-full shadow-glow-sm tracking-wider">
                {p.badge}
              </span>
            )}
 
            <div>
              <div className="flex items-start justify-between gap-2 min-h-[3.25rem]">
                <h3 className="font-display text-lg font-bold text-on-surface leading-snug">{p.name}</h3>
                {!p.popular && (
                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant uppercase tracking-wider shrink-0">
                    {p.badge}
                  </span>
                )}
              </div>
 
              <div className="mt-5 flex items-baseline gap-1">
                <span className="font-display text-4xl sm:text-5xl font-extrabold text-on-surface">{p.price}</span>
                <span className="text-xs text-on-surface-variant font-semibold">/ {p.period}</span>
              </div>
              <p className="text-xs font-bold text-primary mt-1.5">{p.credits}</p>
 
              <div className="my-6 pt-6 border-t border-outline-variant/30 space-y-3.5">
                {p.features.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs text-on-surface-variant font-medium">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
 
            <motion.button
              whileHover={{ scale: processingPlanId ? 1 : 1.02 }}
              whileTap={{ scale: processingPlanId ? 1 : 0.98 }}
              onClick={() => handleSelectPlan(p)}
              disabled={processingPlanId !== null}
              className={`w-full py-3.5 rounded-2xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-60 ${
                p.popular
                  ? 'bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary-dark text-white shadow-md shadow-primary/25'
                  : 'bg-surface-container-high hover:bg-surface-container-highest text-on-surface'
              }`}
            >
              {processingPlanId === p.id ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <span>Get Started with {p.name}</span>
              )}
            </motion.button>
          </motion.div>
        ))}
      </div>
 
      {/* Success Modal */}
      <AnimatePresence>
        {successPlan && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-surface-container-lowest border border-outline-variant/40 rounded-4xl p-8 max-w-md w-full shadow-2xl text-center space-y-5"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center border border-emerald-500/20">
                <CheckCircle2 className="w-8 h-8" />
              </div>
 
              <div>
                <h3 className="font-display text-xl font-bold text-on-surface">Upgrade Successful!</h3>
                <p className="text-xs text-on-surface-variant mt-1 font-medium">
                  Your {successPlan.name} credits have been added to your account balance.
                </p>
              </div>
 
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setSuccessPlan(null);
                  navigate('/dashboard');
                }}
                className="w-full py-3.5 rounded-2xl bg-primary text-white text-xs font-bold shadow-md shadow-primary/20 transition-all"
              >
                Return to Dashboard
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
 