import React, { useState } from 'react';
import { Mail, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function SidebarNewsletter() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please provide a valid email.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email, 
          preferences: ['Decision Science', 'Mindset & Resilience', 'High Performance'] 
        })
      });

      if (!response.ok) {
        throw new Error('Newsletter dispatch server error.');
      }

      const data = await response.json();
      if (data.success) {
        setIsSuccess(true);
      } else {
        throw new Error(data.error || 'Failed to subscribe.');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Failed to subscribe. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white border-2 border-black p-5 font-sans rounded-none">
      {!isSuccess ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-stone-400 font-bold block mb-1">
              Cognitive Dispatch
            </span>
            <h3 className="font-serif text-lg font-bold text-stone-900 leading-tight">
              Daily Insights & Updates
            </h3>
            <p className="text-stone-500 text-xs mt-1.5 leading-relaxed">
              Receive daily performance-modelling blueprints and direct blog updates to secure your psychological edge.
            </p>
          </div>

          <div className="space-y-2">
            <div className="relative">
              <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                id="sidebar-email-input"
                type="email"
                placeholder="operator@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-8 pr-2 py-2 bg-white border border-stone-300 text-xs placeholder-stone-400 focus:outline-none focus:border-black text-stone-900 transition-all font-sans rounded-none"
                required
              />
            </div>

            {errorMessage && (
              <p className="text-[10px] text-red-650 font-bold">
                {errorMessage}
              </p>
            )}
          </div>

          <button
            id="btn-sidebar-subscribe"
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-black hover:bg-stone-850 text-white disabled:bg-stone-300 py-2.5 text-[10px] font-bold uppercase tracking-[0.15em] transition-colors rounded-none cursor-pointer flex items-center justify-center gap-1.5"
          >
            {isSubmitting ? (
              <span>Subscribing...</span>
            ) : (
              <>
                <span>Get Daily Insights</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>

          <div className="flex items-center gap-1.5 text-[8px] text-stone-400 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 flex-shrink-0" />
            <span>NO SPAM • ONE-CLICK UNSUBSCRIBE</span>
          </div>
        </form>
      ) : (
        <div className="text-center py-4 space-y-3 animate-fade-in">
          <div className="w-8 h-8 bg-black text-white rounded-none flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <h4 className="font-serif text-sm font-bold text-stone-900">Subscription Activated</h4>
          <p className="text-stone-500 text-[11px] leading-relaxed font-sans">
            Your email has been added. Daily mental updates are slated for shipment. Welcome to the cohort.
          </p>
        </div>
      )}
    </div>
  );
}
