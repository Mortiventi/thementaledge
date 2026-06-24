import React, { useState } from 'react';
import { Activity, ShieldAlert, Sparkles, HelpCircle, ArrowRight, BookOpen, RefreshCw, AlertTriangle } from 'lucide-react';
import { BLOG_POSTS } from '../data/blogPosts';
import { BlogPost, PsychologyTopic } from '../types';

interface AssessmentQuestion {
  id: number;
  text: string;
  dimension: string;
  relatedPostId: string;
  relatedTopic: PsychologyTopic;
  scaleLabels: { min: string; max: string };
}

export default function SelfAssessment({
  onSelectPost,
  onNavigateToGenerator,
}: {
  onSelectPost: (post: BlogPost) => void;
  onNavigateToGenerator: (topic: PsychologyTopic) => void;
}) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [isFinished, setIsFinished] = useState(false);

  const questions: AssessmentQuestion[] = [
    {
      id: 1,
      text: "I struggle to separate my self-worth and mood from my company's daily performance metrics or funding rounds.",
      dimension: "Identity Fusion (The Founder's Trap)",
      relatedPostId: "1",
      relatedTopic: "Imposter Syndrome",
      scaleLabels: { min: "Strongly Separate", max: "Highly Fused" }
    },
    {
      id: 2,
      text: "By mid-afternoon, I find myself postponing complex tactical planning or defaulting to impulsive shortcuts.",
      dimension: "Executive Decision Fatigue",
      relatedPostId: "2",
      relatedTopic: "Decision Fatigue",
      scaleLabels: { min: "Always Alert", max: "Severely Fatigued" }
    },
    {
      id: 3,
      text: "Our core team prioritizes polite public agreement over heated constructive disagreement during strategy alignment.",
      dimension: "Conformity Culture vs. Psychological Safety",
      relatedPostId: "3",
      relatedTopic: "Team Psychological Safety",
      scaleLabels: { min: "Radically Candor", max: "Artificial Harmony" }
    },
    {
      id: 4,
      text: "I experience chronic mental friction when sitting down to work, and struggle to trigger periods of deep focus flow.",
      dimension: "High-Performance Exhaustion",
      relatedPostId: "4",
      relatedTopic: "Burnout & Boundaries",
      scaleLabels: { min: "Effortless Flow", max: "Deep Depletion" }
    },
    {
      id: 5,
      text: "I harbor a quiet, nagging suspicion that my professional achievements are accidental and fear public exposure.",
      dimension: "Imposter Adaptation",
      relatedPostId: "1",
      relatedTopic: "Imposter Syndrome",
      scaleLabels: { min: "Grounded Confidence", max: "High Imposter Anxiety" }
    }
  ];

  const handleAnswerSelect = (score: number) => {
    const updatedAnswers = { ...answers, [questions[currentQuestionIndex].id]: score };
    setAnswers(updatedAnswers);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setIsFinished(true);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setCurrentQuestionIndex(0);
    setIsFinished(false);
  };

  const calculateResults = () => {
    let totalScore = 0;
    const dimensionDetails: { name: string; score: number; relatedPostId: string; relatedTopic: PsychologyTopic }[] = [];

    questions.forEach((q) => {
      const score = answers[q.id] || 3;
      totalScore += score;
      dimensionDetails.push({
        name: q.dimension,
        score,
        relatedPostId: q.relatedPostId,
        relatedTopic: q.relatedTopic
      });
    });

    // Score classification
    let severity: 'Minimal' | 'Moderate' | 'Severe' = 'Minimal';
    let summaryText = '';
    let bgColor = 'bg-emerald-50 text-emerald-800 border-emerald-200';
    let iconColor = 'text-emerald-600';

    if (totalScore <= 12) {
      severity = 'Minimal';
      summaryText = 'Your cognitive reserves are well-buffered. You have successfully established structural boundaries and decision heuristics to preserve your executive prefrontal focus.';
    } else if (totalScore <= 18) {
      severity = 'Moderate';
      summaryText = 'You are experiencing moderate cognitive and emotional friction. Identity fusion or decision fatigue is beginning to compromise your sympathetic stress response, signaling early exhaustion.';
      bgColor = 'bg-amber-50 text-amber-800 border-amber-200';
      iconColor = 'text-amber-600';
    } else {
      severity = 'Severe';
      summaryText = 'High-intensity cognitive wear. Severe identity fusion, executive fatigue, or team conformity is restricting your creative problem-solving capacity and risking chronic adrenal burnout.';
      bgColor = 'bg-rose-50 text-rose-800 border-rose-200';
      iconColor = 'text-rose-600';
    }

    return { totalScore, severity, summaryText, bgColor, iconColor, dimensionDetails };
  };

  const results = isFinished ? calculateResults() : null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in">
      <div className="bg-white border-2 border-black p-6 sm:p-8 rounded-none">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-stone-200 pb-5 mb-6">
          <Activity className="w-6 h-6 text-stone-900" />
          <div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">Mindset Audit</h2>
            <p className="text-xs text-stone-400 font-sans font-medium uppercase tracking-tight mt-0.5">
              Rapid clinical diagnostic for founders and executives to evaluate cognitive friction.
            </p>
          </div>
        </div>

        {!isFinished ? (
          <div>
            {/* Progress indicators */}
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.2em] text-stone-400 mb-6 font-bold">
              <span>Auditing Indicator {currentQuestionIndex + 1} of {questions.length}</span>
              <span>{Math.round(((currentQuestionIndex) / questions.length) * 100)}% Complete</span>
            </div>
            
            {/* Progress bar */}
            <div className="w-full h-1.5 bg-stone-100 rounded-none mb-8 overflow-hidden">
              <div 
                className="h-full bg-black transition-all duration-300"
                style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
              />
            </div>

            {/* Dimension Title */}
            <span className="text-[10px] font-mono uppercase tracking-widest text-stone-400 font-bold block mb-2">
              Metric: {questions[currentQuestionIndex].dimension}
            </span>

            {/* Question Text */}
            <h3 className="font-serif text-xl sm:text-2xl font-medium text-stone-900 mb-8 leading-snug">
              "{questions[currentQuestionIndex].text}"
            </h3>

            {/* Custom 5-point responsive scale buttons */}
            <div className="space-y-4">
              <div className="grid grid-cols-5 gap-2.5 sm:gap-4">
                {[1, 2, 3, 4, 5].map((score) => (
                  <button
                    key={score}
                    id={`scale-btn-${score}`}
                    onClick={() => handleAnswerSelect(score)}
                    className="aspect-square sm:aspect-auto sm:py-4 bg-white hover:bg-black hover:text-white border border-stone-300 rounded-none font-mono text-sm sm:text-base font-bold flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95 group"
                  >
                    <span>{score}</span>
                  </button>
                ))}
              </div>

              {/* Scale extremes labels */}
              <div className="flex justify-between items-center text-[10px] font-mono text-stone-400 font-bold uppercase tracking-widest px-1 pt-1.5">
                <span>{questions[currentQuestionIndex].scaleLabels.min} (1)</span>
                <span>{questions[currentQuestionIndex].scaleLabels.max} (5)</span>
              </div>
            </div>
          </div>
        ) : (
          results && (
            <div className="space-y-8 animate-fade-in">
              {/* Severity Summary block */}
              <div className="p-5 border-2 border-black bg-stone-50 flex flex-col sm:flex-row gap-4 items-start rounded-none">
                <ShieldAlert className="w-6 h-6 flex-shrink-0 mt-0.5 text-black" />
                <div>
                  <h3 className="font-serif text-lg font-bold text-stone-900">
                    Diagnostic Outcome: {results.severity} Friction ({results.totalScore} / 25)
                  </h3>
                  <p className="text-sm mt-2 leading-relaxed font-sans text-stone-600">
                    {results.summaryText}
                  </p>
                </div>
              </div>

              {/* Dimension breakdowns */}
              <div className="space-y-4">
                <h4 className="font-sans text-[10px] font-bold uppercase tracking-widest text-stone-400">
                  Individual Attribute Scores:
                </h4>
                <div className="space-y-3 font-sans">
                  {results.dimensionDetails.map((dim, idx) => (
                    <div key={idx} className="bg-white border border-stone-200 p-3 flex items-center justify-between gap-4 rounded-none">
                      <div>
                        <span className="text-xs font-bold text-stone-900">{dim.name}</span>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <button
                            onClick={() => {
                              const match = BLOG_POSTS.find(p => p.id === dim.relatedPostId);
                              if (match) onSelectPost(match);
                            }}
                            className="inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-stone-500 hover:text-black transition-colors"
                          >
                            <BookOpen className="w-3 h-3" />
                            <span>Read Advisory Article</span>
                          </button>
                          <span className="text-stone-300">•</span>
                          <button
                            onClick={() => onNavigateToGenerator(dim.relatedTopic)}
                            className="inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-stone-500 hover:text-black transition-colors"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>Run AI Analysis</span>
                          </button>
                        </div>
                      </div>

                      {/* Micro score block */}
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {[1, 2, 3, 4, 5].map((bullet) => (
                          <div 
                            key={bullet}
                            className={`w-2 h-2 rounded-none ${
                              bullet <= dim.score 
                                ? dim.score >= 4 ? 'bg-black' : dim.score >= 3 ? 'bg-stone-500' : 'bg-stone-300'
                                : 'bg-stone-100'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended next steps block */}
              <div className="border-t border-stone-200 pt-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
                <button
                  id="btn-assessment-reset"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-stone-400 hover:text-black transition-colors font-bold"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Restart Audit</span>
                </button>

                <button
                  id="btn-navigate-to-archive"
                  onClick={() => onNavigateToGenerator('Imposter Syndrome')}
                  className="inline-flex items-center gap-2 bg-black hover:bg-stone-850 text-white px-5 py-3 text-xs font-bold tracking-widest uppercase transition-colors rounded-none cursor-pointer"
                >
                  <span>Go to AI Insight Lab</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
