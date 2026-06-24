import React, { useState, useEffect } from 'react';
import { Sparkles, HelpCircle, Save, Trash2, ArrowRight, Share2, Clipboard, Heart, AlertCircle, BookOpen } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { PsychologyTopic, DailyInsightResponse } from '../types';

interface SavedManualInsight {
  id: string;
  topic: PsychologyTopic;
  context: string;
  date: string;
  data: DailyInsightResponse;
  notes: string;
}

export default function InsightGenerator() {
  const [selectedTopic, setSelectedTopic] = useState<PsychologyTopic>('Imposter Syndrome');
  const [customContext, setCustomContext] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [insightData, setInsightData] = useState<DailyInsightResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  
  // Interactive reflection states
  const [reflectionAnswer, setReflectionAnswer] = useState('');
  const [isReflectionSaved, setIsReflectionSaved] = useState(false);
  
  // Saved manual states
  const [savedInsights, setSavedInsights] = useState<SavedManualInsight[]>([]);
  const [activeSavedInsightId, setActiveSavedInsightId] = useState<string | null>(null);

  const topics: { name: PsychologyTopic; summary: string }[] = [
    { name: 'Imposter Syndrome', summary: 'Dread that your success is unearned and exposure is imminent.' },
    { name: 'Decision Fatigue', summary: 'Erosion of choice quality after prolonged strategic sessions.' },
    { name: 'Burnout & Boundaries', summary: 'Depletion of physical/mental reserve due to chronic high stakes.' },
    { name: 'Co-Founder Friction', summary: 'Cognitive misalignment and interpersonal gridlocks between builders.' },
    { name: 'Performance Anxiety', summary: 'Sympathetic nervous system overload prior to high-stakes pitches or reviews.' },
    { name: 'Team Psychological Safety', summary: 'Subconscious hesitation of teammates to voice warnings or failure points.' },
  ];

  // Load saved insights from local storage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('mental_edge_saved_manual');
      if (stored) {
        setSavedInsights(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load saved manual insights:', e);
    }
  }, []);

  // Save insights helper
  const saveSavedInsightsToStorage = (updated: SavedManualInsight[]) => {
    try {
      localStorage.setItem('mental_edge_saved_manual', JSON.stringify(updated));
      setSavedInsights(updated);
    } catch (e) {
      console.error('Failed to save manual insights to storage:', e);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setErrorMessage('');
    setInsightData(null);
    setReflectionAnswer('');
    setIsReflectionSaved(false);

    try {
      const response = await fetch('/api/gemini/generate-insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: selectedTopic,
          customContext: customContext.trim() || undefined
        })
      });

      if (!response.ok) {
        throw new Error('Failed to reach cognitive generator server.');
      }

      const data = await response.json();
      setInsightData(data);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'An error occurred during performance analysis. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveToManual = () => {
    if (!insightData) return;

    const newSaved: SavedManualInsight = {
      id: Math.random().toString(36).substring(2, 9),
      topic: selectedTopic,
      context: customContext.trim(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      data: insightData,
      notes: reflectionAnswer
    };

    const updated = [newSaved, ...savedInsights];
    saveSavedInsightsToStorage(updated);
    setActiveSavedInsightId(newSaved.id);
    setIsReflectionSaved(true);
  };

  const handleDeleteSaved = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = savedInsights.filter(item => item.id !== id);
    saveSavedInsightsToStorage(filtered);
    if (activeSavedInsightId === id) {
      setActiveSavedInsightId(null);
    }
  };

  const handleSelectSaved = (item: SavedManualInsight) => {
    setSelectedTopic(item.topic);
    setCustomContext(item.context);
    setInsightData(item.data);
    setReflectionAnswer(item.notes);
    setIsReflectionSaved(true);
    setActiveSavedInsightId(item.id);
  };

  const handleUpdateNotes = () => {
    if (!activeSavedInsightId) return;
    const updated = savedInsights.map(item => {
      if (item.id === activeSavedInsightId) {
        return { ...item, notes: reflectionAnswer };
      }
      return item;
    });
    saveSavedInsightsToStorage(updated);
    setIsReflectionSaved(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
      {/* Left Column: Topics Selector & Configurations */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white border-2 border-black p-5 sm:p-6 rounded-none">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-stone-900" />
            <h2 className="font-sans font-bold text-sm uppercase tracking-wider text-stone-900">
              Cognitive Formulation Lab
            </h2>
          </div>
          
          <p className="text-xs text-stone-500 mb-6 leading-relaxed">
            Configure an expert executive diagnostic. Choose a primary friction area, add optional business coordinates, and request a personalized strategic brief.
          </p>

          <form onSubmit={handleGenerate} className="space-y-5">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-stone-400 mb-2 font-bold">
                1. Select Friction Point:
              </label>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {topics.map((t) => (
                  <label
                    key={t.name}
                    className={`flex items-start gap-3 p-3 border text-left cursor-pointer transition-all rounded-none ${
                      selectedTopic === t.name
                        ? 'bg-black text-white border-black'
                        : 'bg-white text-stone-850 border-stone-200 hover:border-black'
                    }`}
                  >
                    <input
                      type="radio"
                      name="psychology-topic"
                      value={t.name}
                      checked={selectedTopic === t.name}
                      onChange={() => {
                        setSelectedTopic(t.name);
                        setInsightData(null);
                        setActiveSavedInsightId(null);
                        setReflectionAnswer('');
                        setIsReflectionSaved(false);
                      }}
                      className="sr-only"
                    />
                    <div className="mt-0.5">
                      <div className="text-xs font-bold uppercase tracking-wider">{t.name}</div>
                      <div className={`text-[10px] mt-1 leading-normal ${
                        selectedTopic === t.name ? 'text-stone-300' : 'text-stone-500'
                      }`}>
                        {t.summary}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="custom-context-input" className="block text-[10px] font-mono uppercase tracking-widest text-stone-400 mb-1.5 font-bold">
                2. Specify Context / Hurdles (Optional):
              </label>
              <textarea
                id="custom-context-input"
                rows={3}
                placeholder="E.g., 'Currently closing a $2M Seed round. Co-founder wants to hire aggressively; I am hesitant and paralyzed about burning cash. Disagreement is stalling operations.'"
                value={customContext}
                onChange={(e) => setCustomContext(e.target.value)}
                className="w-full bg-white border border-stone-300 rounded-none p-3 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-black transition-all font-sans"
              />
              <span className="text-[10px] text-stone-400 block mt-1.5 leading-normal font-medium">
                Providing precise hurdles allows Gemini to calibrate exact tactical cognitive coping strategies.
              </span>
            </div>

            <button
              id="btn-generate-bespoke-insight"
              type="submit"
              disabled={isGenerating}
              className="w-full bg-black text-white hover:bg-stone-850 disabled:bg-stone-300 py-3 text-xs font-bold uppercase tracking-[0.2em] transition-colors rounded-none cursor-pointer flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-stone-500 border-t-white rounded-none animate-spin" />
                  <span>Synthesizing Formulation...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Formulate Strategic Brief</span>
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
        </div>

        {/* Saved Insights Manual */}
        <div className="bg-white border border-stone-200 p-5 rounded-none">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-sans font-bold text-[10px] uppercase tracking-widest text-stone-400">
              Your Custom Mindset Manual
            </h3>
            <span className="text-[10px] font-mono bg-stone-150 text-stone-800 px-2.5 py-0.5 rounded-none font-bold">
              {savedInsights.length} Entries
            </span>
          </div>

          {savedInsights.length === 0 ? (
            <p className="text-xs text-stone-450 italic py-4 text-center">
              Generate and save insights to compile your bespoke cognitive operations manual.
            </p>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {savedInsights.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleSelectSaved(item)}
                  className={`group p-2.5 border text-left cursor-pointer flex items-center justify-between gap-3 transition-all rounded-none ${
                    activeSavedInsightId === item.id
                      ? 'bg-stone-100 border-stone-350'
                      : 'bg-white border-stone-200 hover:border-black'
                  }`}
                >
                  <div className="truncate">
                    <p className="text-xs font-bold text-stone-900 truncate">{item.topic}</p>
                    <p className="text-[10px] text-stone-400 font-mono">{item.date}</p>
                  </div>
                  <button
                    onClick={(e) => handleDeleteSaved(item.id, e)}
                    className="p-1 rounded-none text-stone-400 hover:text-black hover:bg-stone-100 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                    aria-label="Delete manual entry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Strategic Brief Display Card */}
      <div className="lg:col-span-7">
        {!insightData && !isGenerating ? (
          <div className="h-full min-h-[400px] border-2 border-dashed border-stone-300 rounded-none flex flex-col items-center justify-center text-center p-6 bg-white">
            <HelpCircle className="w-8 h-8 text-stone-300 mb-3" />
            <h3 className="font-serif text-lg font-semibold text-stone-700 mb-1">No Active Brief</h3>
            <p className="text-xs text-stone-400 max-w-sm leading-relaxed">
              Configure parameters on the left and click "Formulate Strategic Brief". Your customized clinical performance brief will be displayed here in publication format.
            </p>
          </div>
        ) : isGenerating ? (
          <div className="h-full min-h-[400px] border-2 border-black rounded-none flex flex-col items-center justify-center text-center p-6 bg-white animate-pulse">
            <div className="w-10 h-10 border-2 border-black border-t-transparent rounded-none animate-spin mb-4" />
            <h3 className="font-serif text-lg font-semibold text-stone-900 mb-1">Synthesizing Neuro-Formulation</h3>
            <p className="text-[11px] text-stone-500 max-w-sm leading-relaxed font-mono">
              [Mapping PFC cognitive reserves... Applying ACT reframing matrix... Extracting corporate behavior heuristics...]
            </p>
          </div>
        ) : (
          <div className="bg-white border-2 border-black rounded-none p-6 sm:p-8 space-y-8 animate-fade-in font-serif">
            {/* Header / Seal */}
            <div className="flex justify-between items-start border-b border-stone-200 pb-5">
              <div>
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-stone-400 block mb-1 font-bold">
                  Mental Edge Lab brief
                </span>
                <h2 className="text-2xl font-bold text-stone-900 font-serif">
                  Cognitive Protocol: {selectedTopic}
                </h2>
                <p className="text-[10px] font-mono text-stone-400 mt-1 uppercase tracking-widest font-bold">
                  Compiled {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
              </div>

              <div className="flex items-center gap-1.5 font-sans" onClick={e => e.stopPropagation()}>
                <button
                  id="btn-save-to-manual"
                  onClick={handleSaveToManual}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 border border-stone-300 text-[10px] font-bold uppercase tracking-wider text-stone-700 transition-colors rounded-none cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{activeSavedInsightId ? 'Saved' : 'Save to Manual'}</span>
                </button>
              </div>
            </div>

            {/* Anchoring Quote Block */}
            {insightData?.quote && (
              <blockquote className="border-l-2 border-black pl-4 py-1 italic text-stone-700 text-sm leading-relaxed">
                "{insightData.quote.text}"
                <span className="block text-[10px] font-sans not-italic font-bold text-stone-400 mt-1.5 uppercase tracking-widest">
                  — {insightData.quote.author}
                </span>
              </blockquote>
            )}

            {/* Core Formulation Insight */}
            <div className="space-y-3">
              <h4 className="font-sans text-[10px] font-bold uppercase tracking-widest text-stone-400">
                Diagnostic Analysis & Clinical Reframing
              </h4>
              <div className="markdown-body prose prose-stone max-w-none text-stone-850 text-sm sm:text-base leading-relaxed">
                <ReactMarkdown>{insightData?.insight}</ReactMarkdown>
              </div>
            </div>

            {/* Recommended Protocol list */}
            {insightData?.actionSteps && (
              <div className="space-y-4 pt-4 border-t border-stone-100">
                <h4 className="font-sans text-[10px] font-bold uppercase tracking-widest text-stone-400">
                  Prescribed Daily Protocols
                </h4>
                <ol className="list-none space-y-3 font-sans">
                  {insightData.actionSteps.map((step, index) => (
                    <li key={index} className="flex gap-4 items-start text-xs text-stone-750 leading-relaxed">
                      <span className="w-5 h-5 bg-stone-100 text-stone-800 flex items-center justify-center text-[10px] font-mono font-bold flex-shrink-0 border border-stone-250 rounded-none">
                        {index + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Self-Reflection Journal Block */}
            {insightData?.reflectionPrompt && (
              <div className="space-y-3 pt-6 border-t border-stone-200">
                <h4 className="font-sans text-[10px] font-bold uppercase tracking-widest text-stone-400 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-stone-500" />
                  Interactive Reflection Workspace
                </h4>
                <p className="italic text-stone-600 text-xs leading-relaxed">
                  "{insightData.reflectionPrompt}"
                </p>

                <div className="font-sans space-y-3 pt-2">
                  <textarea
                    id="reflection-notes-area"
                    rows={4}
                    placeholder="Document your immediate realizations here. Saving this brief will preserve your notes in your Custom Mindset Manual."
                    value={reflectionAnswer}
                    onChange={(e) => {
                      setReflectionAnswer(e.target.value);
                      setIsReflectionSaved(false);
                    }}
                    className="w-full bg-stone-50 border border-stone-200 rounded-none p-3 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-black transition-all"
                  />
                  
                  {activeSavedInsightId && (
                    <button
                      id="btn-update-notes"
                      onClick={handleUpdateNotes}
                      className="inline-flex items-center gap-1.5 bg-black hover:bg-stone-850 text-white py-2 px-3 text-[10px] font-bold uppercase tracking-wider rounded-none cursor-pointer"
                    >
                      <Save className="w-3 h-3" />
                      <span>{isReflectionSaved ? 'Notes Synced' : 'Update Journal Notes'}</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
