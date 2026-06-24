import React, { useState } from 'react';
import { ArrowLeft, Heart, Eye, Clock, BookOpen, Send, Sparkles, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { BlogPost } from '../types';

interface ReadingViewProps {
  post: BlogPost;
  onBack: () => void;
  onLike: (id: string) => void;
  liked: boolean;
}

export default function ReadingView({ post, onBack, onLike, liked }: ReadingViewProps) {
  const [personalHurdle, setPersonalHurdle] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [reframeResult, setReframeResult] = useState<{
    reframe: string;
    action: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleApplyReframe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!personalHurdle.trim()) return;

    setIsGenerating(true);
    setErrorMessage('');
    setReframeResult(null);

    try {
      const response = await fetch('/api/gemini/generate-insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: mapCategoryToTopic(post.category),
          customContext: personalHurdle
        })
      });

      if (!response.ok) {
        throw new Error('Failed to reach reframing engine.');
      }

      const data = await response.json();
      
      // Parse the response from gemini which is expected to have:
      // { insight, actionSteps, reflectionPrompt, quote }
      if (data.insight) {
        setReframeResult({
          reframe: data.insight,
          action: data.actionSteps?.[0] || 'Implement structural cognitive boundaries today.'
        });
      } else {
        throw new Error('Invalid reframe format received.');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'An error occurred during cognitive reframing. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Helper to map blog category to our strict PsychologyTopic list
  function mapCategoryToTopic(category: BlogPost['category']) {
    switch (category) {
      case 'Decision Science': return 'Decision Fatigue';
      case 'High Performance': return 'Burnout & Boundaries';
      case 'Leadership Psychology': return 'Team Psychological Safety';
      case 'Mindset & Resilience': return 'Imposter Syndrome';
      default: return 'Imposter Syndrome';
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in">
      {/* Back Button */}
      <button
        id="btn-back-to-feed"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-stone-500 hover:text-stone-900 mb-8 transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span>Back to Insights Feed</span>
      </button>

      <article className="border-b border-stone-200 pb-12">
        {/* Category Header */}
        <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-widest text-stone-500 mb-4">
          <span>{post.category}</span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {post.readTime}
          </span>
          <span>•</span>
          <span>Published {post.date}</span>
        </div>

        {/* Title */}
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-stone-950 mb-6 leading-tight">
          {post.title}
        </h1>

        {/* Author Bio Card */}
        <div className="bg-stone-50 border border-stone-200 p-4 sm:p-5 flex items-start gap-4 mb-8 rounded-none">
          <div className="w-12 h-12 rounded-none bg-stone-200 border border-stone-300 flex items-center justify-center font-mono text-stone-700 text-sm font-bold flex-shrink-0 select-none">
            {post.author.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-900">{post.author}</h4>
            <p className="text-xs text-stone-500 mt-0.5 font-medium">{post.authorRole}</p>
            <p className="text-[10px] text-stone-400 mt-2 italic font-mono uppercase tracking-wider">Mental Edge Editorial Advisor & Clinical Partner</p>
          </div>
        </div>

        {/* Markdown Content Block */}
        <div className="markdown-body prose prose-stone max-w-none">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>

        {/* Post Interaction */}
        <div className="flex items-center justify-between border-t border-b border-stone-200/80 py-4 mt-12 text-stone-500 font-mono text-xs">
          <div className="flex items-center gap-6">
            <button
              id="btn-like-article"
              onClick={() => onLike(post.id)}
              className={`flex items-center gap-2 hover:text-rose-600 transition-colors ${liked ? 'text-rose-600 font-bold' : ''}`}
            >
              <Heart className={`w-4 h-4 ${liked ? 'fill-rose-600 text-rose-600' : ''}`} />
              <span>{post.likes + (liked ? 1 : 0)} Likes</span>
            </button>
            <span className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-stone-400" />
              <span>{post.views + 1} Views</span>
            </span>
          </div>
          
          <div className="text-stone-400 text-[11px]">
            © {new Date().getFullYear()} Mental Edge. All Rights Reserved.
          </div>
        </div>
      </article>

      {/* Dynamic Interactive Clinical Reframe Worksheet */}
      <section className="mt-12 bg-white border-2 border-black p-6 sm:p-8 rounded-none">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-5 h-5 text-black" />
          <h3 className="font-sans font-bold text-sm uppercase tracking-wider text-stone-900">
            Interactive Reframing Workshop
          </h3>
        </div>
        <p className="text-stone-500 text-xs mb-6 leading-relaxed">
          Struggling with a personal hurdle similar to this article? State your challenge below. Using the therapeutic methodologies of this dispatch, our server-side cognitive engine will structure an instant, clinical reframe and next-step actions.
        </p>

        <form onSubmit={handleApplyReframe} className="space-y-4">
          <div>
            <label htmlFor="hurdle-input" className="block text-[10px] font-mono uppercase tracking-widest text-stone-400 mb-1.5 font-bold">
              Your Business Hurdle / Automatic Thought:
            </label>
            <textarea
              id="hurdle-input"
              rows={3}
              placeholder="Example: 'I'm delaying critical product choices because if I make the wrong decision, the team will lose trust in me and the business might fail.'"
              value={personalHurdle}
              onChange={(e) => setPersonalHurdle(e.target.value)}
              className="w-full bg-white border border-stone-300 rounded-none p-3 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-black transition-all font-sans"
              required
            />
          </div>

          <button
            id="btn-reframe-submit"
            type="submit"
            disabled={isGenerating || !personalHurdle.trim()}
            className="inline-flex items-center gap-2 bg-black text-white hover:bg-stone-850 disabled:bg-stone-300 px-5 py-3 rounded-none text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            {isGenerating ? (
              <>
                <div className="w-3 h-3 border-2 border-stone-500 border-t-white rounded-none animate-spin" />
                <span>Refactoring Cognition...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Apply Reframe via AI Lab</span>
              </>
            )}
          </button>
        </form>

        {errorMessage && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-none text-xs flex items-start gap-2 animate-fade-in">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {reframeResult && (
          <div className="mt-6 p-5 sm:p-6 bg-stone-50 border border-stone-200 rounded-none animate-fade-in text-stone-800 font-sans">
            <div className="border-l-2 border-black pl-4 space-y-4">
              <div>
                <span className="text-[9px] font-mono uppercase tracking-wider text-stone-400 font-bold block mb-1">
                  Clinical Reframe Insight:
                </span>
                <div className="text-sm font-serif italic text-stone-900 leading-relaxed whitespace-pre-line prose max-w-none">
                  <ReactMarkdown>{reframeResult.reframe}</ReactMarkdown>
                </div>
              </div>

              <div className="pt-3 border-t border-stone-200">
                <span className="text-[9px] font-mono uppercase tracking-wider text-stone-400 font-bold block mb-1">
                  Prescribed Micro-Action:
                </span>
                <p className="text-xs font-semibold text-stone-800">
                  {reframeResult.action}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
