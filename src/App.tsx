import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ArticleCard from './components/ArticleCard';
import ReadingView from './components/ReadingView';
import InsightGenerator from './components/InsightGenerator';
import SelfAssessment from './components/SelfAssessment';
import NewsletterForm from './components/NewsletterForm';
import SidebarNewsletter from './components/SidebarNewsletter';
import { BLOG_POSTS } from './data/blogPosts';
import { BlogPost, PsychologyTopic } from './types';
import { BookOpen, Sparkles, TrendingUp, Compass, Award } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'archive' | 'generator' | 'assessment'>('archive');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  
  // Persistence for liked articles
  const [likedPostIds, setLikedPostIds] = useState<string[]>([]);

  // Load liked posts from LocalStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('mental_edge_liked_posts');
      if (stored) {
        setLikedPostIds(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load liked posts:', e);
    }
  }, []);

  // Save liked post helper
  const handleLikePost = (id: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    let updated: string[];
    if (likedPostIds.includes(id)) {
      updated = likedPostIds.filter(postId => postId !== id);
    } else {
      updated = [...likedPostIds, id];
    }
    setLikedPostIds(updated);
    try {
      localStorage.setItem('mental_edge_liked_posts', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to persist liked posts:', e);
    }
  };

  // Filter posts based on search query and category
  const filteredPosts = BLOG_POSTS.filter((post) => {
    const matchesSearch = 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.author.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === '' || post.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Navigation handlers from other components
  const handleSelectPost = (post: BlogPost) => {
    setSelectedPost(post);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToGenerator = (topic: PsychologyTopic) => {
    setActiveTab('generator');
    setSelectedPost(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Note: InsightGenerator will automatically adjust to this topic based on state trigger
  };

  // Find the lead featured article (e.g., the first post if no filters are active)
  const isFiltered = searchQuery !== '' || selectedCategory !== '';
  const leadPost = !isFiltered && filteredPosts.length > 0 ? filteredPosts[0] : null;
  const remainingPosts = leadPost ? filteredPosts.slice(1) : filteredPosts;

  // Compute 3 most popular blog posts for the "Featured Content" section
  const featuredPosts = [...BLOG_POSTS]
    .sort((a, b) => b.views - a.views)
    .slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-[#fcfbf9] text-[#1c1917] selection:bg-stone-200">
      {/* Banner Advertisement/Message */}
      <div className="bg-stone-950 text-stone-300 text-center py-2 px-4 text-[11px] font-mono tracking-wider uppercase border-b border-stone-800">
        <span className="text-stone-400 font-semibold mr-1.5">[LAB BRIEF]:</span> 
        Unlock server-side cognitive formulations. Synthesize a bespoke brief in the <span className="text-white underline cursor-pointer font-bold" onClick={() => { setActiveTab('generator'); setSelectedPost(null); }}>AI Insight Lab</span>
      </div>

      {/* Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setSelectedPost(null); // Reset read view when changing tabs
        }}
        searchQuery={searchQuery}
        setSearchQuery={(q) => {
          setSearchQuery(q);
          if (activeTab !== 'archive') {
            setActiveTab('archive');
          }
          setSelectedPost(null);
        }}
        selectedCategory={selectedCategory}
        setSelectedCategory={(cat) => {
          setSelectedCategory(cat);
          if (activeTab !== 'archive') {
            setActiveTab('archive');
          }
          setSelectedPost(null);
        }}
        isReading={!!selectedPost}
      />

      {/* Main Container */}
      <main className="flex-grow max-w-6xl w-full mx-auto px-4 py-8">
        
        {/* Full Post Reading View */}
        {selectedPost ? (
          <ReadingView
            post={selectedPost}
            onBack={() => setSelectedPost(null)}
            onLike={(id) => handleLikePost(id)}
            liked={likedPostIds.includes(selectedPost.id)}
          />
        ) : (
          <>
            {/* Archive View Tab */}
            {activeTab === 'archive' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12 items-start animate-fade-in">
                
                {/* Left: Main Content Column */}
                <div className="lg:col-span-8 space-y-12">
                  
                  {/* 1. Feature Grid Header Title (Only shown if filtered) */}
                  {isFiltered && (
                    <div className="border-b border-stone-200 pb-4 mb-6">
                      <p className="text-xs font-mono uppercase text-stone-500 tracking-wider">
                        Search Results for: {selectedCategory || 'All'} {searchQuery ? `"${searchQuery}"` : ''}
                      </p>
                      <h2 className="text-2xl font-serif font-bold text-stone-900 mt-1">
                        Showing {filteredPosts.length} matches
                      </h2>
                    </div>
                  )}

                  {/* 2. Featured Content Section (3 Popular/Recent Posts) */}
                  {!isFiltered && (
                    <section className="space-y-6">
                      <div className="border-b-2 border-black pb-2 flex items-center justify-between">
                        <h3 className="font-sans font-bold text-[10px] uppercase tracking-widest text-stone-900 flex items-center gap-2">
                          <TrendingUp className="w-4 h-4" />
                          <span>Featured Content</span>
                        </h3>
                        <span className="text-[9px] font-mono uppercase text-stone-400 font-bold">Popular Dispatches</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {featuredPosts.map((post) => (
                          <div 
                            key={post.id} 
                            className="border border-stone-200 bg-white p-5 flex flex-col justify-between hover:border-black transition-colors group cursor-pointer"
                            onClick={() => handleSelectPost(post)}
                          >
                            <div className="space-y-2">
                              <span className="text-[9px] font-mono font-bold text-stone-400 uppercase tracking-widest block">
                                {post.category}
                              </span>
                              <h4 className="font-serif text-sm font-bold text-stone-950 group-hover:text-black leading-snug">
                                {post.title}
                              </h4>
                              <p className="text-stone-500 text-xs leading-relaxed line-clamp-4">
                                {post.summary}
                              </p>
                            </div>
                            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-900 group-hover:underline flex items-center gap-1 mt-6">
                              <span>Read More</span>
                              <span className="group-hover:translate-x-1 transition-transform">→</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* 3. Featured Weekly Lead Dispatch (Only when unfiltered) */}
                  {leadPost && (
                    <section className="space-y-6">
                      <div className="border-b-2 border-black pb-2 flex items-center justify-between">
                        <h3 className="font-sans font-bold text-[10px] uppercase tracking-widest text-stone-900">
                          Featured Weekly Dispatch
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-b border-stone-200 pb-12 cursor-pointer group" onClick={() => handleSelectPost(leadPost)}>
                        {/* Visual Graphic Representation Placeholder */}
                        <div className="lg:col-span-7 bg-white rounded-none border-2 border-black p-8 sm:p-12 flex flex-col justify-between min-h-[320px] relative overflow-hidden transition-all duration-300">
                          {/* Subtle elegant architectural decoration */}
                          <div className="absolute right-0 bottom-0 translate-y-8 translate-x-8 opacity-[0.03] select-none pointer-events-none">
                            <Compass className="w-80 h-80 text-black" />
                          </div>

                          <div className="space-y-4 relative z-10">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-black text-white text-[9px] font-bold uppercase tracking-widest rounded-none">
                              <span className="w-1.5 h-1.5 bg-white" />
                              Editor's choice
                            </span>
                            
                            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-950 leading-tight tracking-tight mt-2 group-hover:text-stone-850 transition-colors">
                              {leadPost.title}
                            </h2>
                            
                            <p className="text-stone-600 font-sans text-sm leading-relaxed max-w-2xl">
                              {leadPost.summary}
                            </p>
                          </div>

                          <div className="flex items-center gap-6 mt-8 relative z-10 text-[10px] font-mono uppercase tracking-wider text-stone-400 font-bold">
                            <span>{leadPost.readTime}</span>
                            <span>•</span>
                            <span>Written by {leadPost.author}</span>
                          </div>
                        </div>

                        {/* Meta/Sidebar section for the lead post */}
                        <div className="lg:col-span-5 flex flex-col justify-between py-2">
                          <div className="space-y-5">
                            <h4 className="text-[10px] font-mono uppercase tracking-widest text-stone-400 font-bold border-b-2 border-black pb-2">
                              Primary Concepts Explored
                            </h4>
                            
                            <ul className="space-y-3 font-sans text-xs text-stone-600">
                              <li className="flex items-start gap-2">
                                <span className="text-black font-mono font-bold mt-0.5">■</span>
                                <span><strong>Cognitive Fusion:</strong> How identity merges with organizational parameters.</span>
                              </li>
                              <li className="flex items-start gap-2">
                                <span className="text-black font-mono font-bold mt-0.5">■</span>
                                <span><strong>Self-as-Context (ACT):</strong> Separation mechanisms of client-clinician therapy.</span>
                              </li>
                              <li className="flex items-start gap-2">
                                <span className="text-black font-mono font-bold mt-0.5">■</span>
                                <span><strong>Ego Diversification:</strong> Portfolio theory mapped to human resilience.</span>
                              </li>
                            </ul>
                          </div>

                          <div className="pt-8 border-t border-stone-200 mt-8 lg:mt-0 flex items-center justify-between">
                            <div className="text-xs font-mono font-bold uppercase tracking-wider text-stone-900 group-hover:underline inline-flex items-center gap-1.5">
                              <span>Begin Reading Article</span>
                              <span className="group-hover:translate-x-1.5 transition-transform">→</span>
                            </div>
                            <div className="text-[10px] font-mono text-stone-400 font-bold">
                              Likes: {leadPost.likes + (likedPostIds.includes(leadPost.id) ? 1 : 0)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>
                  )}

                  {/* 4. Article Grid Feed */}
                  <section className="space-y-6">
                    <h4 className="text-[10px] font-mono uppercase tracking-widest text-stone-400 font-bold border-b-2 border-black pb-2">
                      {isFiltered ? 'Dispatches matching criteria' : 'All Editorial Dispatches'}
                    </h4>
                    
                    {filteredPosts.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {filteredPosts.map((post) => (
                          <ArticleCard
                            key={post.id}
                            post={post}
                            onRead={handleSelectPost}
                            onLike={handleLikePost}
                            liked={likedPostIds.includes(post.id)}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-16 border-2 border-dashed border-stone-300 rounded-none bg-white">
                        <p className="text-xs text-stone-500 font-mono uppercase tracking-wider">
                          No articles match your criteria. Refine your query or check back for new dispatches.
                        </p>
                      </div>
                    )}
                  </section>

                  {/* 5. Footer Newsletter Block */}
                  <section className="pt-6">
                    <NewsletterForm />
                  </section>
                </div>

                {/* Right: Sticky Sidebar */}
                <aside className="lg:col-span-4 space-y-8 lg:sticky lg:top-24">
                  {/* Email Subscription Widget */}
                  <SidebarNewsletter />

                  {/* Quick Topics Card */}
                  <div className="border border-stone-200 bg-white p-5 rounded-none">
                    <h3 className="font-sans font-bold text-[10px] uppercase tracking-widest text-stone-400 mb-4">
                      Psychological Domains
                    </h3>
                    <ul className="space-y-3 font-sans text-xs text-stone-600">
                      <li className="flex items-center justify-between border-b border-stone-100 pb-2">
                        <span className="font-semibold text-stone-800">Decision Science</span>
                        <span className="text-[10px] font-mono text-stone-400">1 Dispatch</span>
                      </li>
                      <li className="flex items-center justify-between border-b border-stone-100 pb-2">
                        <span className="font-semibold text-stone-800">High Performance</span>
                        <span className="text-[10px] font-mono text-stone-400">1 Dispatch</span>
                      </li>
                      <li className="flex items-center justify-between border-b border-stone-100 pb-2">
                        <span className="font-semibold text-stone-800">Leadership Psychology</span>
                        <span className="text-[10px] font-mono text-stone-400">1 Dispatch</span>
                      </li>
                      <li className="flex items-center justify-between pb-1">
                        <span className="font-semibold text-stone-800">Mindset & Resilience</span>
                        <span className="text-[10px] font-mono text-stone-400">1 Dispatch</span>
                      </li>
                    </ul>
                  </div>

                  {/* Editorial Advisory */}
                  <div className="border border-stone-200 bg-stone-50/50 p-5 rounded-none text-stone-500 text-xs leading-relaxed space-y-2">
                    <h4 className="font-sans font-bold text-[9px] uppercase tracking-wider text-stone-400">
                      Editorial Stance
                    </h4>
                    <p className="font-serif italic text-stone-600">
                      "We do not publish productivity hacks or corporate buzzwords. Every dispatch is a rigorous investigation into cognitive architecture, clinically verified for executive leaders."
                    </p>
                  </div>
                </aside>

              </div>
            )}

            {/* AI Insight Lab Tab */}
            {activeTab === 'generator' && <InsightGenerator />}

            {/* Mindset Audit Tab */}
            {activeTab === 'assessment' && (
              <SelfAssessment
                onSelectPost={handleSelectPost}
                onNavigateToGenerator={handleNavigateToGenerator}
              />
            )}
          </>
        )}
      </main>

      {/* Persistent Footer */}
      <footer className="border-t-2 border-black bg-white py-12 text-stone-500 font-mono text-[10px] text-center space-y-4 mt-16">
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-stone-400 font-bold uppercase tracking-wider">
          <span className="hover:text-black hover:underline cursor-pointer" onClick={() => { setActiveTab('archive'); setSelectedPost(null); }}>Dispatches</span>
          <span>|</span>
          <span className="hover:text-black hover:underline cursor-pointer" onClick={() => { setActiveTab('generator'); setSelectedPost(null); }}>AI Formulation Lab</span>
          <span>|</span>
          <span className="hover:text-black hover:underline cursor-pointer" onClick={() => { setActiveTab('assessment'); setSelectedPost(null); }}>Mindset Audit</span>
        </div>
        <p className="max-w-md mx-auto text-stone-400 leading-normal px-4 font-sans text-xs">
          All editorial materials are compiled by certified executive psychology practitioners and cognitive advisors. The AI Insight Lab leverages advanced performance modeling strictly for self-development purposes.
        </p>
        <p className="text-stone-300 font-bold">
          © {new Date().getFullYear()} Mental Edge Dispatch LLC. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
}
