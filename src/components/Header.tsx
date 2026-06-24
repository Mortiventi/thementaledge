import React from 'react';
import { Search, Brain, Newspaper, Activity, Sparkles } from 'lucide-react';

interface HeaderProps {
  activeTab: 'archive' | 'generator' | 'assessment';
  setActiveTab: (tab: 'archive' | 'generator' | 'assessment') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  isReading?: boolean;
}

export default function Header({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  isReading = false,
}: HeaderProps) {
  const categories = [
    'All Insights',
    'Decision Science',
    'High Performance',
    'Leadership Psychology',
    'Mindset & Resilience',
  ];

  const [isScrolled, setIsScrolled] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    // Initialize state
    handleScroll();

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const shouldShrink = isReading || isScrolled;

  return (
    <header className="border-b border-stone-200 bg-stone-50/50 backdrop-blur-sm sticky top-0 z-40 transition-colors duration-300">
      {/* Top Meta-Bar */}
      <div className="max-w-6xl mx-auto px-4 py-1.5 flex justify-between items-center text-[10px] font-mono uppercase tracking-widest text-stone-500 border-b border-stone-100">
        <div className="flex items-center gap-4">
          <span>Issue No. 108</span>
          <span className="hidden sm:inline text-stone-300">|</span>
          <span className="hidden sm:inline">Mental Edge weekly dispatch</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Active Subscribers: <span className="font-semibold text-stone-800">14,820</span></span>
          <span className="text-stone-300">|</span>
          <span>{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
        </div>
      </div>

      {/* Main Branding Masthead */}
      <div 
        id="header-masthead"
        className={`max-w-6xl mx-auto px-4 flex flex-col items-center text-center transition-all duration-300 ${
          shouldShrink ? 'py-3 border-b border-stone-100' : 'py-6 md:py-8'
        }`}
      >
        {!shouldShrink && (
          <div className="flex items-center gap-2.5 mb-1 select-none animate-fade-in">
            <Brain className="w-6 h-6 text-stone-800 animate-pulse" />
            <span className="font-mono text-[11px] font-medium tracking-[0.25em] text-stone-500 uppercase">Executive Cognitive Science</span>
          </div>
        )}
        
        <h1 
          className={`font-serif font-bold tracking-tight text-stone-900 cursor-pointer transition-all duration-300 ${
            shouldShrink ? 'text-xl sm:text-2xl mt-0 mb-0' : 'text-4xl sm:text-5xl md:text-6xl mt-2 mb-3'
          }`}
          onClick={() => setActiveTab('archive')}
        >
          Mental Edge
        </h1>
        
        {!shouldShrink && (
          <p className="font-serif italic text-xs sm:text-sm text-stone-500 max-w-lg animate-fade-in">
            Clinical psychology, cognitive neuroscience, and behavioral economics engineered for high-performance builders and executives.
          </p>
        )}
      </div>

      {/* Navigation and Actions Row */}
      <div className="max-w-6xl mx-auto px-4 pb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-t border-b border-stone-200/80 py-3.5">
          {/* Section Selector Tabs */}
          <nav className="flex items-center gap-1 sm:gap-2">
            <button
              id="nav-archive-btn"
              onClick={() => setActiveTab('archive')}
              className={`flex items-center gap-2 px-3.5 sm:px-4.5 py-2 text-[10px] font-bold uppercase tracking-wider transition-all ${
                activeTab === 'archive'
                  ? 'bg-black text-white'
                  : 'text-stone-600 hover:text-black hover:bg-stone-100'
              }`}
            >
              <Newspaper className="w-3.5 h-3.5" />
              <span>Articles Archive</span>
            </button>

            <button
              id="nav-generator-btn"
              onClick={() => setActiveTab('generator')}
              className={`flex items-center gap-2 px-3.5 sm:px-4.5 py-2 text-[10px] font-bold uppercase tracking-wider transition-all ${
                activeTab === 'generator'
                  ? 'bg-black text-white'
                  : 'text-stone-600 hover:text-black hover:bg-stone-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Insight Lab</span>
            </button>

            <button
              id="nav-assessment-btn"
              onClick={() => setActiveTab('assessment')}
              className={`flex items-center gap-2 px-3.5 sm:px-4.5 py-2 text-[10px] font-bold uppercase tracking-wider transition-all ${
                activeTab === 'assessment'
                  ? 'bg-black text-white'
                  : 'text-stone-600 hover:text-black hover:bg-stone-100'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Mindset Audit</span>
            </button>
          </nav>

          {/* Search Box */}
          <div className="relative max-w-xs w-full md:w-64 self-end md:self-auto">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              id="header-search-input"
              type="text"
              placeholder="Search concepts, tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 bg-stone-50 border border-stone-200 text-xs placeholder-stone-450 focus:outline-none focus:border-black text-stone-900 transition-all"
            />
          </div>
        </div>

        {/* Category Filters (Only shown in Archive view) */}
        {activeTab === 'archive' && (
          <div className="flex items-center gap-2 overflow-x-auto py-3 no-scrollbar border-b border-stone-100">
            <span className="text-[10px] font-mono uppercase tracking-widest text-stone-400 whitespace-nowrap mr-2">
              Filter Category:
            </span>
            <div className="flex items-center gap-1.5">
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat || (cat === 'All Insights' && selectedCategory === '');
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat === 'All Insights' ? '' : cat)}
                    className={`px-3 py-1 text-[10px] uppercase tracking-wider transition-all whitespace-nowrap font-bold border ${
                      isSelected
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'text-stone-500 hover:text-black hover:bg-stone-100 border-stone-200'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
