'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  X, 
  User, 
  Mail, 
  Globe, 
  Clock, 
  MessageSquare,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  Play,
  Archive,
  Inbox,
  Loader2,
  Trash2,
  Calendar
} from 'lucide-react';

interface Note {
  id: string;
  content: string;
  createdAt: string;
  admin: {
    username: string;
  };
}

interface FeedbackDetailData {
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
  clientIp: string | null;
  userAgent: string | null;
  createdAt: string;
  notes: Note[];
}

interface FeedbackDetailProps {
  id: string;
  onClose: () => void;
}

export default function FeedbackDetail({ id, onClose }: FeedbackDetailProps) {
  const queryClient = useQueryClient();
  const [noteContent, setNoteContent] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);



  // Query: Fetch feedback details
  const { data: feedback, isLoading, isError, error } = useQuery<FeedbackDetailData>({
    queryKey: ['feedback', id],
    queryFn: async () => {
      const res = await fetch(`/api/v1/feedback/${id}`);
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error?.message || 'Failed to fetch details.');
      }
      return result.data;
    },
    enabled: !!id,
  });

  // Mutation: Update status
  const statusMutation = useMutation({
    mutationFn: async (newStatus: string) => {
      const res = await fetch(`/api/v1/feedback/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error?.message || 'Failed to update status.');
      }
      return result.data;
    },
    onSuccess: () => {
      // Invalidate both queue and single details queries
      queryClient.invalidateQueries({ queryKey: ['feedback'] });
      queryClient.invalidateQueries({ queryKey: ['feedback', id] });
    },
  });

  // Esc, R, I, P keyboard shortcuts for quick triaging
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === 'escape') {
        onClose();
      } else if (key === 'r') {
        statusMutation.mutate('RESOLVED');
      } else if (key === 'i') {
        statusMutation.mutate('INBOX');
      } else if (key === 'p') {
        statusMutation.mutate('IN_PROGRESS');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, statusMutation, id]);

  // Mutation: Add audit note
  const noteMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await fetch(`/api/v1/feedback/${id}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error?.message || 'Failed to append note.');
      }
      return result.data;
    },
    onSuccess: () => {
      setNoteContent('');
      setNoteError(null);
      // Invalidate queries to reload note list
      queryClient.invalidateQueries({ queryKey: ['feedback', id] });
    },
    onError: (err: any) => {
      setNoteError(err.message || 'Failed to submit note.');
    },
  });

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (noteContent.trim().length === 0) {
      setNoteError('Note content cannot be empty');
      return;
    }
    noteMutation.mutate(noteContent);
  };

  const getStatusButton = (status: string, targetStatus: string, label: string, icon: any) => {
    const Icon = icon;
    const isCurrent = status === targetStatus;
    const isPending = statusMutation.isPending && statusMutation.variables === targetStatus;

    return (
      <button
        onClick={() => statusMutation.mutate(targetStatus)}
        disabled={isCurrent || statusMutation.isPending}
        className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold border-2 transition-all duration-150 ${
          isCurrent 
            ? 'bg-black border-black text-white shadow-md cursor-not-allowed scale-[1.02]'
            : 'bg-white border-gray-200 text-gray-700 hover:border-gray-400 hover:bg-gray-50 active:scale-95 disabled:opacity-50'
        }`}
      >
        {isPending ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Icon className="w-3.5 h-3.5" />
        )}
        <span>{label}</span>
      </button>
    );
  };

  if (isLoading) {
    return (
      <div className="w-full md:w-[450px] border-l border-border-subtle bg-bg-surface flex items-center justify-center p-6">
        <Loader2 className="w-8 h-8 animate-spin text-accent-feature" />
      </div>
    );
  }

  if (isError || !feedback) {
    return (
      <div className="w-full md:w-[450px] border-l border-border-subtle bg-bg-surface p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-semibold text-accent-bug">Error occurred</h3>
          <button onClick={onClose} className="p-1 hover:bg-bg-hover rounded">
            <X className="w-4 h-4 text-text-muted" />
          </button>
        </div>
        <p className="text-xs text-text-secondary leading-relaxed">
          {error?.message || 'Failed to inspect ticket details.'}
        </p>
      </div>
    );
  }

  // Format creation dates
  const createdDate = new Date(feedback.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="w-full md:w-[480px] border-l border-border-subtle bg-bg-surface flex flex-col justify-between h-full z-20 animate-fade-in">
      
      {/* Header Panel */}
      <div className="border-b border-gray-200 p-6 flex justify-between items-center bg-gray-50/50">
        <div>
          <h3 className="text-xs font-bold tracking-wider text-gray-500 uppercase" style={{ fontFamily: '"Elms Sans", sans-serif' }}>FEEDBACK DETAIL</h3>
          <span className="text-[10px] font-mono text-gray-400 select-all">{feedback.id}</span>
        </div>
        <button 
          onClick={onClose} 
          className="rounded p-1 hover:bg-gray-200 transition-colors"
          aria-label="Close detail panel (Esc)"
        >
          <X className="w-4.5 h-4.5 text-gray-400 hover:text-black" />
        </button>
      </div>

      {/* Main Body Scroller */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {/* Title and comment */}
        <div className="space-y-3">
          <h2 className="text-xl font-black text-black leading-snug tracking-tight" style={{ fontFamily: '"Elms Sans", sans-serif' }}>
            {feedback.title}
          </h2>
          <div className="bg-white border-2 border-gray-200 rounded-2xl p-4 text-xs font-medium text-gray-700 leading-relaxed whitespace-pre-wrap shadow-sm">
            {feedback.comment}
          </div>
        </div>

        {/* Workflow Action Toggles */}
        <div className="space-y-2.5">
          <h4 className="text-[10px] font-bold tracking-wider text-gray-500 uppercase" style={{ fontFamily: '"Elms Sans", sans-serif' }}>TRIAGE WORKFLOW STATE</h4>
          <div className="flex flex-wrap gap-2">
            {getStatusButton(feedback.status, 'INBOX', 'Inbox', Inbox)}
            {getStatusButton(feedback.status, 'TRIAGED', 'Triage', Play)}
            {getStatusButton(feedback.status, 'IN_PROGRESS', 'Progress', Clock)}
            {getStatusButton(feedback.status, 'RESOLVED', 'Resolve', CheckCircle)}
            {getStatusButton(feedback.status, 'ARCHIVED', 'Archive', Archive)}
          </div>
        </div>

        {/* Summary Metadata Table */}
        <div className="space-y-3 border-t border-b border-gray-200 py-6">
          <h4 className="text-[10px] font-bold tracking-wider text-gray-500 uppercase" style={{ fontFamily: '"Elms Sans", sans-serif' }}>METADATA SUMMARY</h4>
          <div className="grid grid-cols-2 gap-4 text-xs bg-white p-4 rounded-2xl border-2 border-gray-200 shadow-sm font-medium">
            <div className="space-y-1">
              <span className="text-gray-400 block font-bold text-[10px] uppercase">Priority Rating:</span>
              <span className="font-mono text-black font-bold">{feedback.rating} / 5</span>
            </div>
            <div className="space-y-1">
              <span className="text-gray-400 block font-bold text-[10px] uppercase">Urgency Score:</span>
              <span className="font-mono font-bold text-red-600">{feedback.urgencyScore} / 100</span>
            </div>
            <div className="space-y-1">
              <span className="text-gray-400 block font-bold text-[10px] uppercase">Sentiment Tag:</span>
              <span className="font-mono font-bold text-black uppercase">{feedback.sentimentLabel} ({feedback.sentimentScore.toFixed(1)})</span>
            </div>
            <div className="space-y-1">
              <span className="text-gray-400 block font-bold text-[10px] uppercase">Created Date:</span>
              <span className="font-mono text-black">{new Date(feedback.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="space-y-1 col-span-2">
              <span className="text-gray-400 block font-bold text-[10px] uppercase">Customer Email:</span>
              {feedback.reporterEmail ? (
                <a 
                  href={`mailto:${feedback.reporterEmail}`} 
                  className="font-mono text-black hover:underline flex items-center space-x-1.5 font-bold"
                >
                  <Mail className="w-3.5 h-3.5 text-gray-500" />
                  <span>{feedback.reporterEmail}</span>
                </a>
              ) : (
                <span className="font-mono text-gray-400 italic">Anonymous Client</span>
              )}
            </div>
            <div className="space-y-1">
              <span className="text-gray-400 block font-bold text-[10px] uppercase">Client IP:</span>
              <span className="font-mono text-black">{feedback.clientIp || 'unknown'}</span>
            </div>
            <div className="space-y-1">
              <span className="text-gray-400 block font-bold text-[10px] uppercase">User Agent:</span>
              <span className="font-mono text-black block truncate max-w-[200px]" title={feedback.userAgent || ''}>
                {feedback.userAgent || 'unknown'}
              </span>
            </div>
          </div>
        </div>

        {/* Internal Audit Notes Timeline */}
        <div className="space-y-4">
          <h4 className="text-[10px] font-bold tracking-wider text-gray-500 uppercase" style={{ fontFamily: '"Elms Sans", sans-serif' }}>INTERNAL NOTES ({feedback.notes.length})</h4>
          
          {feedback.notes.length === 0 ? (
            <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 text-xs font-medium">
              No internal audit notes logged yet.
            </div>
          ) : (
            <div className="space-y-4">
              {feedback.notes.map((note) => {
                const noteDate = new Date(note.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div key={note.id} className="border-2 border-gray-200 bg-white rounded-2xl p-4 space-y-2 shadow-sm font-medium">
                    <div className="flex justify-between items-center text-[10px] font-mono text-gray-500">
                      <span className="flex items-center space-x-1 font-bold text-black">
                        <User className="w-3 h-3 text-black" />
                        <span>{note.admin.username}</span>
                      </span>
                      <span>{noteDate}</span>
                    </div>
                    <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {note.content}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Note Creator Input Form Panel */}
      <div className="border-t border-gray-200 p-6 bg-gray-50/50">
        <form onSubmit={handleNoteSubmit} className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-bold tracking-wider text-gray-500 uppercase" style={{ fontFamily: '"Elms Sans", sans-serif' }}>ADD AUDIT NOTE</label>
            <span className="text-[9px] font-mono text-gray-400 font-bold">{noteContent.length} / 1000</span>
          </div>
          <textarea
            rows={3}
            placeholder="Write internal notes, diagnostics, or status logs..."
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            disabled={noteMutation.isPending}
            className="w-full bg-white border-2 border-gray-200 rounded-xl px-3 py-2 text-xs text-black placeholder:text-gray-400 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all resize-none shadow-sm disabled:opacity-50"
          />
          
          {noteError && (
            <p className="text-[10px] text-red-500 flex items-center space-x-1 font-bold" role="alert">
              <AlertCircle className="w-3 h-3" />
              <span>{noteError}</span>
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={noteMutation.isPending || noteContent.trim().length === 0}
              className="inline-flex items-center space-x-1.5 bg-black text-white font-bold text-xs px-5 py-2.5 rounded-xl hover:bg-gray-900 transition-all shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {noteMutation.isPending && <Loader2 className="w-3 h-3 animate-spin" />}
              <span>Add Note</span>
            </button>
          </div>
        </form>
      </div>

    </div>
  );
}
