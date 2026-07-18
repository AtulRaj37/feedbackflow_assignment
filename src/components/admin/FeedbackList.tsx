'use client';

import React from 'react';
import { 
  Search, 
  Filter, 
  Sparkles, 
  Bug, 
  HelpCircle, 
  FileText,
  Clock,
  ArrowRight,
  TrendingDown,
  User,
  AlertCircle
} from 'lucide-react';

interface FeedbackItem {
  id: string;
  category: string;
  title: string;
  comment: string;
  rating: number;
  sentimentScore: number;
  sentimentLabel: string;
  urgencyScore: number;
  status: string;
  reporterName: string | null;
  reporterEmail: string | null;
  createdAt: string;
  _count?: {
    notes: number;
  };
}

interface FeedbackListProps {
  items: FeedbackItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  search: string;
  onSearchChange: (search: string) => void;
  categoryFilter: string;
  onCategoryChange: (category: string) => void;
  statusFilter: string;
  onStatusChange: (status: string) => void;
  sentimentFilter: string;
  onSentimentChange: (sentiment: string) => void;
  page: number;
  onPageChange: (page: number) => void;
  total: number;
  limit: number;
  isLoading: boolean;
}

export default function FeedbackList({
  items,
  selectedId,
  onSelect,
  search,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  statusFilter,
  onStatusChange,
  sentimentFilter,
  onSentimentChange,
  page,
  onPageChange,
  total,
  limit,
  isLoading,
}: FeedbackListProps) {
  const totalPages = Math.ceil(total / limit) || 1;

  // Render category badges with custom styling
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'bug': return { icon: Bug, color: 'text-accent-bug bg-accent-bug-bg border-accent-bug/10' };
      case 'feature': return { icon: Sparkles, color: 'text-accent-feature bg-accent-feature-bg border-accent-feature/10' };
      case 'inquiry': return { icon: HelpCircle, color: 'text-accent-neutral bg-accent-neutral-bg border-accent-neutral/10' };
      default: return { icon: FileText, color: 'text-text-muted bg-bg-surface border-border-subtle' };
    }
  };

  // Render status pills
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'INBOX': return 'bg-zinc-800 text-zinc-300 border-zinc-700/50';
      case 'TRIAGED': return 'bg-blue-950 text-blue-300 border-blue-800/30';
      case 'IN_PROGRESS': return 'bg-yellow-950 text-yellow-300 border-yellow-800/30';
      case 'RESOLVED': return 'bg-green-950 text-green-300 border-green-800/30';
      default: return 'bg-zinc-950 text-zinc-500 border-zinc-900';
    }
  };

  // Render sentiment indicators
  const getSentimentStyle = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-accent-positive bg-accent-positive-bg border-accent-positive/10';
      case 'negative': return 'text-accent-bug bg-accent-bug-bg border-accent-bug/10';
      default: return 'text-accent-neutral bg-accent-neutral-bg border-accent-neutral/10';
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      
      {/* Search & Filters Bar */}
      <div className="border-b border-border-subtle p-6 space-y-4 bg-bg-surface/50 backdrop-blur-sm sticky top-0 z-10">
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
          <input
            id="triage-search-input"
            type="text"
            placeholder="Search feedback description..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-white border-2 border-gray-200 rounded-xl py-2.5 pl-10 pr-10 text-sm text-black placeholder:text-gray-400 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all shadow-sm"
          />
          <div className="absolute right-3.5 top-3 hidden sm:flex items-center pointer-events-none">
            <kbd className="text-[10px] font-mono border-2 border-gray-200 bg-white px-1.5 py-0.5 rounded text-gray-400 select-none">/</kbd>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 text-black">
          
          {/* Category */}
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">CATEGORY:</span>
            <select
              value={categoryFilter}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="bg-white border-2 border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-black focus:border-black focus:ring-1 focus:ring-black outline-none transition-all cursor-pointer shadow-sm"
            >
              <option value="">All Categories</option>
              <option value="bug">Bugs</option>
              <option value="feature">Features</option>
              <option value="inquiry">Inquiries</option>
              <option value="other">General</option>
            </select>
          </div>

          {/* Status */}
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">STATUS:</span>
            <select
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value)}
              className="bg-white border-2 border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-black focus:border-black focus:ring-1 focus:ring-black outline-none transition-all cursor-pointer shadow-sm"
            >
              <option value="">All Statuses</option>
              <option value="INBOX">Inbox</option>
              <option value="TRIAGED">Triaged</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>

          {/* Sentiment */}
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">SENTIMENT:</span>
            <select
              value={sentimentFilter}
              onChange={(e) => onSentimentChange(e.target.value)}
              className="bg-white border-2 border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-black focus:border-black focus:ring-1 focus:ring-black outline-none transition-all cursor-pointer shadow-sm"
            >
              <option value="">All Sentiments</option>
              <option value="positive">Positive</option>
              <option value="neutral">Neutral</option>
              <option value="negative">Negative</option>
            </select>
          </div>

        </div>

      </div>

      {/* Main List Scroller */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {isLoading ? (
          // Loading Skeleton
          Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="bg-bg-surface/40 border border-border-subtle/50 rounded-lg p-5 space-y-3 animate-pulse">
              <div className="flex justify-between items-center">
                <div className="h-4 bg-zinc-800 rounded w-1/4" />
                <div className="h-4 bg-zinc-800 rounded w-16" />
              </div>
              <div className="h-4 bg-zinc-800 rounded w-3/4" />
              <div className="flex space-x-3">
                <div className="h-3 bg-zinc-800 rounded w-12" />
                <div className="h-3 bg-zinc-800 rounded w-16" />
              </div>
            </div>
          ))
        ) : items.length === 0 ? (
          // Empty state
          <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-bg-surface border border-border-subtle flex items-center justify-center text-text-dim">
              <Clock className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-text-primary">Triage queue empty</h3>
              <p className="text-xs text-text-muted max-w-xs leading-relaxed">
                No tickets match your filters. Pull down or refine search criteria to inspect records.
              </p>
            </div>
          </div>
        ) : (
          // Items Grid
          items.map((item) => {
            const { icon: CatIcon, color: catColor } = getCategoryIcon(item.category);
            const isSelected = selectedId === item.id;
            
            // Format creation date
            const createdDate = new Date(item.createdAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={item.id}
                onClick={() => onSelect(item.id)}
                className={`bg-white border-2 p-5 space-y-3.5 cursor-pointer transition-all duration-150 rounded-[1.25rem] relative ${
                  isSelected 
                    ? 'border-black ring-2 ring-black bg-white shadow-2xl scale-[1.01]' 
                    : 'border-gray-200 hover:border-gray-400 hover:bg-gray-50/50'
                }`}
                role="button"
                aria-pressed={isSelected}
              >
                {/* Meta details */}
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-full border ${catColor}`}>
                      <CatIcon className="w-3 h-3" />
                      <span>{item.category.toUpperCase()}</span>
                    </span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[9px] ${getStatusStyle(item.status)}`}>
                      {item.status}
                    </span>
                  </div>
                  <span className="text-text-dim">{createdDate}</span>
                </div>

                {/* Title & Comment Snippet */}
                <div className="space-y-1.5">
                  <h4 className="text-sm font-semibold text-text-primary tracking-tight leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-xs text-text-secondary leading-relaxed line-clamp-2">
                    {item.comment}
                  </p>
                </div>

                {/* Sentiment, Rating, Notes count indicators */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-[10px] font-mono text-gray-500">
                  <div className="flex items-center space-x-3">
                    <span className={`px-2.5 py-0.5 rounded-full border-2 ${getSentimentStyle(item.sentimentLabel)}`}>
                      {item.sentimentLabel.toUpperCase()}
                    </span>
                    <span className="font-bold">RATING: {item.rating}/5</span>
                    {item._count && item._count.notes > 0 && (
                      <span className="bg-white border-2 border-gray-200 px-2 py-0.5 rounded-full text-[9px] font-bold text-black">
                        {item._count.notes} NOTE{item._count.notes > 1 ? 'S' : ''}
                      </span>
                    )}
                  </div>
                  
                  {/* Urgency Meter */}
                  <div className="flex items-center space-x-1.5 bg-white border-2 border-gray-200 px-2.5 py-0.5 rounded-full shadow-sm text-black font-bold">
                    <span className="text-gray-400 text-[9px]">URGENCY</span>
                    <span className={`font-black ${
                      item.urgencyScore >= 70 ? 'text-red-600' :
                      item.urgencyScore >= 40 ? 'text-amber-600' : 'text-green-600'
                    }`}>
                      {item.urgencyScore}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination Controls */}
      <div className="border-t border-gray-200 p-6 flex justify-between items-center bg-gray-50/50 font-mono text-xs text-gray-500">
        <div className="font-bold">
          Page {page} of {totalPages} ({total} total item{total !== 1 ? 's' : ''})
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1 || isLoading}
            className="border-2 border-gray-200 rounded-xl px-3 py-1.5 bg-white font-bold text-black hover:border-gray-400 hover:bg-gray-50 active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all shadow-sm"
          >
            Previous
          </button>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages || isLoading}
            className="border-2 border-gray-200 rounded-xl px-3 py-1.5 bg-white font-bold text-black hover:border-gray-400 hover:bg-gray-50 active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all shadow-sm"
          >
            Next
          </button>
        </div>
      </div>

    </div>
  );
}
