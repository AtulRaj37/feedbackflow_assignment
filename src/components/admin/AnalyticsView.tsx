'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Inbox, 
  BarChart2, 
  TrendingUp, 
  Clock, 
  MessageSquare,
  AlertCircle,
  Loader2,
  Sparkles,
  Bug,
  HelpCircle,
  FileText
} from 'lucide-react';

interface AnalyticsOverview {
  totalCount: number;
  categories: {
    bug: number;
    feature: number;
    inquiry: number;
    other: number;
  };
  statuses: {
    INBOX: number;
    TRIAGED: number;
    IN_PROGRESS: number;
    RESOLVED: number;
    ARCHIVED: number;
  };
  sentiments: {
    positive: number;
    neutral: number;
    negative: number;
  };
  loopCloseRate: number;
  averageUrgency: number;
}

interface TrendPoint {
  date: string;
  count: number;
  averageSentiment: number;
}

export default function AnalyticsView() {
  // Query: Fetch overview summaries
  const { data: overview, isLoading: isOverviewLoading, isError: isOverviewError } = useQuery<AnalyticsOverview>({
    queryKey: ['analytics', 'overview'],
    queryFn: async () => {
      const res = await fetch('/api/v1/analytics/overview');
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error?.message || 'Failed to fetch analytics overview.');
      }
      return result.data;
    },
  });

  // Query: Fetch historical trends
  const { data: trends, isLoading: isTrendsLoading, isError: isTrendsError } = useQuery<TrendPoint[]>({
    queryKey: ['analytics', 'trends'],
    queryFn: async () => {
      const res = await fetch('/api/v1/analytics/trends');
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error?.message || 'Failed to fetch analytics trends.');
      }
      return result.data;
    },
  });

  const isLoading = isOverviewLoading || isTrendsLoading;
  const isError = isOverviewError || isTrendsError;

  // Custom SVG Chart dimensions
  const chartWidth = 500;
  const chartHeight = 150;
  const padding = 20;

  // Helper: Render custom responsive SVG volume line chart
  const renderVolumeChart = (data: TrendPoint[]) => {
    if (data.length === 0) return null;

    const maxCount = Math.max(...data.map(d => d.count), 5); // default min scale of 5
    const points = data.map((d, index) => {
      const x = padding + (index * (chartWidth - padding * 2)) / (data.length - 1);
      const y = chartHeight - padding - (d.count * (chartHeight - padding * 2)) / maxCount;
      return { x, y, ...d };
    });

    const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    
    // Create fill path closing at bottom
    const fillPath = `${linePath} L ${points[points.length - 1].x} ${chartHeight - padding} L ${points[0].x} ${chartHeight - padding} Z`;

    return (
      <svg className="w-full h-full overflow-visible" viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="volumeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent-feature)" stopOpacity="0.25" />
            <stop offset="100%" stopColor="var(--accent-feature)" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="var(--border-subtle)" strokeWidth="1" />
        <line x1={padding} y1={padding} x2={chartWidth - padding} y2={padding} stroke="var(--border-subtle)" strokeWidth="1" strokeDasharray="4 4" />

        {/* Gradient fill */}
        <path d={fillPath} fill="url(#volumeGrad)" />

        {/* Core Line */}
        <path d={linePath} fill="none" stroke="var(--accent-feature)" strokeWidth="2" strokeLinecap="round" />

        {/* Dots highlight */}
        {points.map((p, i) => (
          <g key={i} className="group/dot cursor-pointer">
            <circle cx={p.x} cy={p.y} r="3" fill="var(--bg-surface)" stroke="var(--accent-feature)" strokeWidth="2" />
            <circle cx={p.x} cy={p.y} r="6" fill="var(--accent-feature)" opacity="0" className="hover:opacity-20 transition-opacity" />
          </g>
        ))}

        {/* Horizontal Dates Label */}
        {points.map((p, i) => (
          <text 
            key={i} 
            x={p.x} 
            y={chartHeight - 4} 
            textAnchor="middle" 
            className="text-[8px] font-mono fill-text-dim"
          >
            {p.date}
          </text>
        ))}
      </svg>
    );
  };

  // Helper: Render custom responsive SVG sentiment area chart
  const renderSentimentChart = (data: TrendPoint[]) => {
    if (data.length === 0) return null;

    // Sentiment values scale from -5 (worst) to 5 (best). We translate it to y coordinates.
    const points = data.map((d, index) => {
      const x = padding + (index * (chartWidth - padding * 2)) / (data.length - 1);
      // Normalized: center (0) is in middle. SentimentScore usually falls -5 to 5.
      const normalizedScore = Math.min(5, Math.max(-5, d.averageSentiment));
      const y = chartHeight / 2 - (normalizedScore * (chartHeight - padding * 2)) / 10;
      return { x, y, ...d };
    });

    const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

    return (
      <svg className="w-full h-full overflow-visible" viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none">
        {/* Zero baseline */}
        <line x1={padding} y1={chartHeight / 2} x2={chartWidth - padding} y2={chartHeight / 2} stroke="var(--border-subtle)" strokeWidth="1" strokeDasharray="3 3" />

        {/* Core Line */}
        <path d={linePath} fill="none" stroke="var(--accent-neutral)" strokeWidth="2" strokeLinecap="round" />

        {/* Highlight points */}
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill="var(--bg-surface)" stroke="var(--accent-neutral)" strokeWidth="2" />
        ))}

        {/* Horizontal Dates Label */}
        {points.map((p, i) => (
          <text 
            key={i} 
            x={p.x} 
            y={chartHeight - 4} 
            textAnchor="middle" 
            className="text-[8px] font-mono fill-text-dim"
          >
            {p.date}
          </text>
        ))}
      </svg>
    );
  };

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto p-6 md:p-12 space-y-8 animate-pulse">
        {/* Grid cards skeletons */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="bg-bg-surface border border-border-subtle/50 rounded-lg p-5 h-24" />
          ))}
        </div>
        {/* Charts Skeletons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-bg-surface border border-border-subtle/50 rounded-lg p-6 h-64" />
          <div className="bg-bg-surface border border-border-subtle/50 rounded-lg p-6 h-64" />
        </div>
      </div>
    );
  }

  if (isError || !overview || !trends) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-accent-bug" />
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-text-primary">Analytics load failure</h3>
          <p className="text-xs text-text-muted max-w-xs leading-relaxed">
            We couldn&apos;t load the analytics dashboard. Please try again in a moment.
          </p>
        </div>
      </div>
    );
  }

  // Handle empty state: no feedback at all
  if (overview.totalCount === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
        <BarChart2 className="w-12 h-12 text-text-dim" />
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-text-primary">No feedback data recorded</h3>
          <p className="text-xs text-text-muted max-w-xs leading-relaxed">
            The analytics charts will display daily submission volumes, sentiment averages, and category metrics once customers register their voices.
          </p>
        </div>
      </div>
    );
  }

  // Calculate distributions
  const categorySplit = Object.entries(overview.categories).map(([key, val]) => ({
    key,
    label: key.charAt(0).toUpperCase() + key.slice(1),
    count: val,
    pct: overview.totalCount > 0 ? Math.round((val / overview.totalCount) * 100) : 0,
  }));

  const statusSplit = Object.entries(overview.statuses).map(([key, val]) => ({
    key,
    label: key,
    count: val,
    pct: overview.totalCount > 0 ? Math.round((val / overview.totalCount) * 100) : 0,
  }));

  const sentimentSplit = Object.entries(overview.sentiments).map(([key, val]) => ({
    key,
    label: key.toUpperCase(),
    count: val,
    pct: overview.totalCount > 0 ? Math.round((val / overview.totalCount) * 100) : 0,
  }));

  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-12 space-y-8 animate-fade-in">
      
      {/* 1. Summary Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Count */}
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 space-y-3 relative group hover:border-black transition-all duration-200 shadow-sm">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold tracking-wider text-gray-500 uppercase" style={{ fontFamily: '"Elms Sans", sans-serif' }}>TOTAL FEEDBACK VOLUME</span>
            <Inbox className="w-4 h-4 text-black opacity-80 group-hover:scale-110 transition-transform" />
          </div>
          <div className="space-y-1">
            <div className="text-4xl font-black text-black tracking-tight">{overview.totalCount}</div>
            <div className="text-[10px] font-bold text-gray-500 uppercase">INBOX SUBMISSIONS</div>
          </div>
        </div>

        {/* Loop Close Rate */}
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 space-y-3 relative group hover:border-black transition-all duration-200 shadow-sm">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold tracking-wider text-gray-500 uppercase" style={{ fontFamily: '"Elms Sans", sans-serif' }}>LOOP CLOSE RATE</span>
            <TrendingUp className="w-4 h-4 text-green-600 opacity-80 group-hover:scale-110 transition-transform" />
          </div>
          <div className="space-y-1">
            <div className="text-4xl font-black text-black tracking-tight">{overview.loopCloseRate}%</div>
            <div className="text-[10px] font-bold text-gray-500 uppercase">RESOLVED TICKETS</div>
          </div>
        </div>

        {/* Avg Urgency Index */}
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 space-y-3 relative group hover:border-black transition-all duration-200 shadow-sm">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold tracking-wider text-gray-500 uppercase" style={{ fontFamily: '"Elms Sans", sans-serif' }}>AVG URGENCY SCORE</span>
            <AlertCircle className="w-4 h-4 text-amber-600 opacity-80 group-hover:scale-110 transition-transform" />
          </div>
          <div className="space-y-1">
            <div className="text-4xl font-black text-black tracking-tight">{overview.averageUrgency}</div>
            <div className="text-[10px] font-bold text-gray-500 uppercase">OUT OF 100 SCALES</div>
          </div>
        </div>

        {/* Sentiment Ratios */}
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 space-y-3 relative group hover:border-black transition-all duration-200 shadow-sm">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold tracking-wider text-gray-500 uppercase" style={{ fontFamily: '"Elms Sans", sans-serif' }}>SENTIMENT PILLS</span>
            <MessageSquare className="w-4 h-4 text-gray-400 opacity-80 group-hover:scale-110 transition-transform" />
          </div>
          <div className="space-y-1">
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-black text-green-600">+{overview.sentiments.positive}</span>
              <span className="text-lg text-gray-300 font-bold">/</span>
              <span className="text-3xl font-black text-red-600">-{overview.sentiments.negative}</span>
            </div>
            <div className="text-[10px] font-bold text-gray-500 uppercase">POS VS NEG COUNT</div>
          </div>
        </div>

      </div>

      {/* 2. SVG Analytics Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Count trends sparkline */}
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex justify-between items-center border-b-2 border-gray-100 pb-4">
            <div>
              <h3 className="text-[10px] font-bold tracking-wider text-gray-500 uppercase" style={{ fontFamily: '"Elms Sans", sans-serif' }}>WEEKLY SUBMISSION TRENDS</h3>
              <p className="text-[10px] font-medium text-gray-400">Daily feedback registration volumes.</p>
            </div>
            <TrendingUp className="w-5 h-5 text-black" />
          </div>
          <div className="h-44 w-full flex items-center justify-center bg-bg-base/30 rounded-lg p-4">
            {renderVolumeChart(trends)}
          </div>
        </div>

        {/* Sentiment scores sparkline */}
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex justify-between items-center border-b-2 border-gray-100 pb-4">
            <div>
              <h3 className="text-[10px] font-bold tracking-wider text-gray-500 uppercase" style={{ fontFamily: '"Elms Sans", sans-serif' }}>WEEKLY SENTIMENT TRENDS</h3>
              <p className="text-[10px] font-medium text-gray-400">Daily average sentiment indices (-5 to +5).</p>
            </div>
            <MessageSquare className="w-5 h-5 text-black" />
          </div>
          <div className="h-44 w-full flex items-center justify-center bg-bg-base/30 rounded-lg p-4">
            {renderSentimentChart(trends)}
          </div>
        </div>

      </div>

      {/* 3. Distribution bar splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Category Split */}
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
          <h3 className="text-[10px] font-bold tracking-wider text-gray-500 uppercase border-b-2 border-gray-100 pb-4" style={{ fontFamily: '"Elms Sans", sans-serif' }}>
            CATEGORY SPLIT
          </h3>
          <div className="space-y-4 pt-2">
            {categorySplit.map((item) => (
              <div key={item.key} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-black font-bold">{item.label}</span>
                  <span className="text-gray-500 font-bold">{item.count} ({item.pct}%)</span>
                </div>
                <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-black rounded-full transition-all duration-500" 
                    style={{ width: `${item.pct}%` }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Status Split */}
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
          <h3 className="text-[10px] font-bold tracking-wider text-gray-500 uppercase border-b-2 border-gray-100 pb-4" style={{ fontFamily: '"Elms Sans", sans-serif' }}>
            STATUS TRIAGE SPLIT
          </h3>
          <div className="space-y-4 pt-2">
            {statusSplit.map((item) => (
              <div key={item.key} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-black font-bold">{item.label}</span>
                  <span className="text-gray-500 font-bold">{item.count} ({item.pct}%)</span>
                </div>
                <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-amber-500 rounded-full transition-all duration-500" 
                    style={{ width: `${item.pct}%` }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sentiment splits */}
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
          <h3 className="text-[10px] font-bold tracking-wider text-gray-500 uppercase border-b-2 border-gray-100 pb-4" style={{ fontFamily: '"Elms Sans", sans-serif' }}>
            SENTIMENT METRIC SPLIT
          </h3>
          <div className="space-y-4 pt-2">
            {sentimentSplit.map((item) => (
              <div key={item.key} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-black font-bold">{item.label}</span>
                  <span className="text-gray-500 font-bold">{item.count} ({item.pct}%)</span>
                </div>
                <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      item.key === 'positive' ? 'bg-green-500' :
                      item.key === 'negative' ? 'bg-red-500' : 'bg-gray-400'
                    }`} 
                    style={{ width: `${item.pct}%` }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
