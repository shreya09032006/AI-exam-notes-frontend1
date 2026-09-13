import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import { CreditCard, ShieldCheck, CheckCircle2, ArrowLeft, Zap, Lock } from 'lucide-react';

export const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { topUpCredits } = useAppStore();

  const plan = location.state?.plan || {
    id: 'pro',
    name: 'Fall Semester Pass (Pro)',
    price: '$29',
    credits: '25 Credits / mo',
  };

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleCompleteOrder = (e) => {
    e.preventDefault();
    topUpCredits(25);
    setIsSuccess(true);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-20">
      <button
        onClick={() => navigate('/pricing')}
        className="inline-flex items-center gap-2 text-xs font-bold text-on-surface-variant hover:text-on-surface transition-colors"
      >
        <div className="w-6 h-6 rounded-lg bg-surface-container-high flex items-center justify-center">
          <ArrowLeft className="w-3.5 h-3.5" />
        </div>
        <span>Back to Pricing</span>
      </button>

      <div className="bg-surface-container-lowest p-6 sm:p-10 rounded-4xl border border-outline-variant/40 shadow-sm space-y-6">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary">
            Checkout Stub
          </span>
          <h1 className="font-display text-2xl font-bold text-on-surface mt-1">Complete Your Upgrade</h1>
          <p className="text-xs text-on-surface-variant font-medium">Review your selected plan and confirm order details.</p>
        </div>

        {/* Order Summary */}
        <div className="bg-surface-container-low p-6 rounded-3xl border border-outline-variant/30 space-y-3">
          <div className="flex justify-between items-center text-sm font-bold text-on-surface">
            <span>{plan.name}</span>
            <span className="text-primary font-display font-extrabold">{plan.price}</span>
          </div>
          <p className="text-xs text-on-surface-variant font-medium">{plan.credits}</p>
          <div className="pt-3 border-t border-outline-variant/20 flex justify-between text-xs font-bold text-on-surface">
            <span>Total Due Today</span>
            <span className="font-display text-lg font-extrabold text-on-surface">{plan.price}</span>
          </div>
        </div>

        {/* Payment Methods */}
        <form onSubmit={handleCompleteOrder} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-on-surface">Payment Method</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2.5 transition-all ${
                  paymentMethod === 'card'
                    ? 'border-primary bg-primary/10 text-primary shadow-xs'
                    : 'border-outline-variant/50 text-on-surface-variant bg-surface-container-low'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>Credit / Debit Card</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('apple')}
                className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2.5 transition-all ${
                  paymentMethod === 'apple'
                    ? 'border-primary bg-primary/10 text-primary shadow-xs'
                    : 'border-outline-variant/50 text-on-surface-variant bg-surface-container-low'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>Apple Pay / GPay</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-on-surface">Cardholder Name</label>
              <input
                type="text"
                required
                defaultValue="Sarah Chen"
                className="w-full h-11 px-4 bg-surface-container-low border border-outline-variant/50 focus:border-primary text-on-surface text-xs font-medium rounded-2xl outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-on-surface">Card Number</label>
              <input
                type="text"
                required
                defaultValue="•••• •••• •••• 4242"
                className="w-full h-11 px-4 bg-surface-container-low border border-outline-variant/50 focus:border-primary text-on-surface text-xs font-medium rounded-2xl outline-none"
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="submit"
            className="w-full h-13 rounded-2xl bg-gradient-to-r from-primary to-violet-600 hover:from-primary-dark hover:to-violet-700 text-white font-bold text-xs flex items-center justify-center gap-2.5 shadow-md shadow-primary/25 transition-all"
          >
            <Lock className="w-4 h-4" />
            <span>Confirm & Pay {plan.price}</span>
          </motion.button>
        </form>
      </div>

      {/* Success Modal */}
      <AnimatePresence>
        {isSuccess && (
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
                  Your credits have been added to your account balance.
                </p>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/dashboard')}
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
