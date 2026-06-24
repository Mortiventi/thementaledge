import React, { useState } from 'react';
import { Send, CheckCircle2, ShieldCheck, Mail, ArrowRight } from 'lucide-react';

export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [preferences, setPreferences] = useState<string[]>(['Decision Science', 'Mindset & Resilience']);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const topics = [
    'Decision Science',
    'High Performance',
    'Leadership Psychology',
    'Mindset & Resilience'
  ];

  const handleCheckboxChange = (topic: string) => {
    if (preferences.includes(topic)) {
      setPreferences(preferences.filter(t => t !== topic));
    } else {
      setPreferences([...preferences, topic]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, preferences })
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
      setErrorMessage(err.message || 'Failed to complete subscription. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white border-2 border-black p-6 sm:p-8 md:p-10 text-stone-900 font-sans animate-fade-in rounded-none">
      {!isSuccess ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Pitch Info */}
          <div className="md:col-span-7 space-y-4">
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-stone-400 font-bold block">
              Weekly Cognitive Dispatch
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-950 leading-tight">
              Secure your psychological leverage.
            </h3>
            <p className="text-stone-600 text-sm leading-relaxed max-w-md">
              Join 14,000+ founders, partners, and high-performance operators. Receive one deeply analyzed mental blueprint, clinical advisory case, or cognitive reframing worksheet every Thursday morning.
            </p>
            <div className="flex flex-wrap items-center gap-2 text-[10px] text-stone-400 font-mono">
              <ShieldCheck className="w-4 h-4 text-stone-400" />
              <span>SPAM FREE • NO CLUTTER • UNSUBSCRIBE IN ONE CLICK</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="md:col-span-5 space-y-4">
            {/* Preferences Checkboxes */}
            <div>
              <span className="block text-[10px] font-mono uppercase tracking-[0.1em] text-stone-400 mb-2 font-bold">
                Choose dispatch topics:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {topics.map((topic) => {
                  const checked = preferences.includes(topic);
                  return (
                    <label
                      key={topic}
                      className={`flex items-center gap-2 p-2 border border-stone-200 bg-white text-[11px] cursor-pointer hover:bg-stone-50 transition-colors select-none rounded-none ${
                        checked ? 'border-black bg-stone-55' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleCheckboxChange(topic)}
                        className="text-black focus:ring-0 focus:ring-offset-0 border-stone-300 w-3 h-3 rounded-none"
                      />
                      <span className="text-stone-700 font-bold text-[10px] uppercase tracking-wider">{topic}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Email Input */}
            <div>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  id="newsletter-email-input"
                  type="email"
                  placeholder="professional@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-3 bg-white border border-stone-300 text-sm placeholder-stone-400 focus:outline-none focus:border-black text-stone-900 transition-all font-sans rounded-none"
                  required
                />
              </div>

              {errorMessage && (
                <p className="text-[11px] text-red-650 mt-1.5 font-bold flex items-center gap-1">
                  <span>*</span> {errorMessage}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              id="btn-newsletter-subscribe"
              type="submit"
              disabled={isSubmitting || preferences.length === 0}
              className="w-full bg-black text-white hover:bg-stone-850 disabled:bg-stone-300 py-3.5 text-xs font-bold uppercase tracking-[0.2em] transition-colors rounded-none cursor-pointer flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <span>Dispatching Subscription...</span>
              ) : (
                <>
                  <span>Subscribe Now</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      ) : (
        <div className="text-center py-6 sm:py-8 space-y-4 max-w-md mx-auto animate-fade-in border-2 border-black p-6 bg-stone-50">
          <div className="w-12 h-12 bg-black text-white rounded-none flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h4 className="font-serif text-xl font-bold text-stone-950">Subscription Operationalized</h4>
          <p className="text-stone-600 text-xs leading-relaxed font-sans">
            Your credentials have been securely registered. Your exclusive weekly dispatches on <strong>{preferences.join(', ')}</strong> are now slated for shipment. Welcome aboard the high-performance mental cohort.
          </p>
        </div>
      )}
    </div>
  );
}
