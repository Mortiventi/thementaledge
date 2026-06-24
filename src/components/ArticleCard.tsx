import React from 'react';
import { Heart, Eye, BookOpen, Clock, ChevronRight } from 'lucide-react';
import { BlogPost } from '../types';

interface ArticleCardProps {
  post: BlogPost;
  onRead: (post: BlogPost) => void;
  onLike: (id: string, e: React.MouseEvent) => void;
  liked: boolean;
}

export default function ArticleCard({ post, onRead, onLike, liked }: ArticleCardProps) {
  // Category coloring mapping
  const categoryColors: Record<BlogPost['category'], { bg: string; text: string; dot: string }> = {
    'Decision Science': { bg: 'bg-emerald-50', text: 'text-emerald-800', dot: 'bg-emerald-500' },
    'High Performance': { bg: 'bg-amber-50', text: 'text-amber-800', dot: 'bg-amber-500' },
    'Leadership Psychology': { bg: 'bg-indigo-50', text: 'text-indigo-800', dot: 'bg-indigo-500' },
    'Mindset & Resilience': { bg: 'bg-rose-50', text: 'text-rose-800', dot: 'bg-rose-500' },
  };

  const colors = categoryColors[post.category] || { bg: 'bg-stone-50', text: 'text-stone-800', dot: 'bg-stone-500' };

  return (
    <article 
      id={`article-card-${post.id}`}
      className="bg-white border border-stone-200 p-5 sm:p-6 hover:shadow-sm hover:border-black transition-all duration-350 flex flex-col justify-between group cursor-pointer"
      onClick={() => onRead(post)}
    >
      <div>
        {/* Top bar with category and metadata */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest ${colors.bg} ${colors.text}`}>
            <span className={`w-1 h-1 ${colors.dot}`} />
            {post.category}
          </span>
          <span className="text-[10px] font-mono text-stone-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {post.readTime}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 leading-tight mb-2.5 group-hover:text-black transition-colors">
          {post.title}
        </h3>

        {/* Summary */}
        <p className="text-stone-600 text-sm leading-relaxed mb-6 font-sans">
          {post.summary}
        </p>
      </div>

      {/* Footer with author info & metrics */}
      <div className="border-t border-stone-200/60 pt-4 mt-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-stone-100 border border-stone-250 flex items-center justify-center font-serif text-stone-700 text-[11px] font-bold select-none">
            {post.author.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <p className="text-xs font-bold text-stone-900">{post.author}</p>
            <p className="text-[10px] text-stone-400 font-medium uppercase tracking-tighter truncate max-w-[120px] sm:max-w-[160px]">{post.authorRole}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-stone-500 font-mono text-[10px]" onClick={e => e.stopPropagation()}>
          <button 
            onClick={(e) => onLike(post.id, e)}
            className={`flex items-center gap-1 transition-colors hover:text-black ${liked ? 'text-black font-semibold' : ''}`}
            aria-label="Like insight"
          >
            <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-black text-black' : ''}`} />
            <span>{post.likes + (liked ? 1 : 0)}</span>
          </button>
          
          <div className="flex items-center gap-1">
            <Eye className="w-3.5 h-3.5 text-stone-400" />
            <span>{post.views}</span>
          </div>

          <ChevronRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </article>
  );
}
