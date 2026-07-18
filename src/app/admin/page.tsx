'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Menu, ShieldAlert, Loader2, RefreshCw } from 'lucide-react';

import Sidebar from '@/components/admin/Sidebar';
import FeedbackList from '@/components/admin/FeedbackList';
import FeedbackDetail from '@/components/admin/FeedbackDetail';
import AnalyticsView from '@/components/admin/AnalyticsView';
import SettingsView from '@/components/admin/SettingsView';

interface FeedbackQueryResponse {
  items: any[];
  total: number;
  page: number;
  limit: number;
}

export default function AdminConsolePage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Navigation and Sidebar state
  const [currentTab, setCurrentTab] = useState<'queue' | 'analytics' | 'settings'>('queue');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Queue query and filter state
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sentimentFilter, setSentimentFilter] = useState('');
  const [page, setPage] = useState(1);
  const limit = 20;

  // Debounce search query to prevent excessive database lookups
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset to page 1 on new search query
    }, 300);

    return () => clearTimeout(handler);
  }, [search]);

  // Query: Fetch feedback queue matching filters
  const { data, isLoading, isError, error, isPlaceholderData } = useQuery<FeedbackQueryResponse>({
    queryKey: ['feedback', { page, limit, debouncedSearch, categoryFilter, statusFilter, sentimentFilter }],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      if (debouncedSearch) params.set('search', debouncedSearch);
      if (categoryFilter) params.set('category', categoryFilter);
      if (statusFilter) params.set('status', statusFilter);
      if (sentimentFilter) params.set('sentiment', sentimentFilter);

      const res = await fetch(`/api/v1/feedback?${params.toString()}`);
      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.error?.message || 'Failed to retrieve feedback feed.');
      }

      return result.data;
    },
    placeholderData: (prev) => prev,
  });

  // Real-Time Server-Sent Events (SSE) listener
  useEffect(() => {
    const eventSource = new EventSource('/api/v1/events');

    eventSource.addEventListener('NEW_FEEDBACK', (event) => {
      // Invalidate query to trigger refetch and display incoming tickets
      queryClient.invalidateQueries({ queryKey: ['feedback'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    });

    eventSource.addEventListener('STATUS_UPDATED', (event: MessageEvent) => {
      try {
        const payload = JSON.parse(event.data);
        queryClient.invalidateQueries({ queryKey: ['feedback'] });
        queryClient.invalidateQueries({ queryKey: ['analytics'] });
        
        // Also invalidate active inspected detail drawer query if its status changed
        if (selectedId && payload.id === selectedId) {
          queryClient.invalidateQueries({ queryKey: ['feedback', selectedId] });
        }
      } catch (err) {
        queryClient.invalidateQueries({ queryKey: ['feedback'] });
        queryClient.invalidateQueries({ queryKey: ['analytics'] });
      }
    });

    return () => {
      eventSource.close();
    };
  }, [queryClient, selectedId]);

  // Keyboard Shortcuts: / to Focus Search, J/K Feed Navigation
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

      // '/' -> Focus Search Input
      if (e.key === '/') {
        e.preventDefault();
        const searchInput = document.getElementById('triage-search-input');
        if (searchInput) {
          searchInput.focus();
        }
        return;
      }

      // If items list is empty, J/K can do nothing
      const items = data?.items || [];
      if (items.length === 0) return;

      // 'j' -> Select next item
      if (key === 'j') {
        e.preventDefault();
        if (!selectedId) {
          setSelectedId(items[0].id);
        } else {
          const currentIndex = items.findIndex((item: any) => item.id === selectedId);
          if (currentIndex !== -1 && currentIndex < items.length - 1) {
            setSelectedId(items[currentIndex + 1].id);
          }
        }
      }

      // 'k' -> Select previous item
      if (key === 'k') {
        e.preventDefault();
        if (!selectedId) {
          setSelectedId(items[items.length - 1].id);
        } else {
          const currentIndex = items.findIndex((item: any) => item.id === selectedId);
          if (currentIndex !== -1 && currentIndex > 0) {
            setSelectedId(items[currentIndex - 1].id);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [data?.items, selectedId]);

  // Reset pagination index on filter alterations
  const handleFilterChange = (setter: (val: string) => void) => (val: string) => {
    setter(val);
    setPage(1);
  };

  // Sign out administrative session
  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const response = await fetch('/api/v1/auth/logout', {
        method: 'POST',
      });
      if (response.ok) {
        router.push('/login');
        router.refresh();
      }
    } catch (err) {
      console.error('Logout error occurred:', err);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-bg-base text-text-primary">
      
      {/* Sidebar Wrapper */}
      <Sidebar
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        onLogout={handleLogout}
        isLoggingOut={isLoggingOut}
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      {/* Main Console Workspace */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Header Panel */}
        <header className="border-b border-border-subtle bg-bg-surface p-4 flex items-center justify-between md:py-5 md:px-6">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="p-1 hover:bg-gray-200 rounded md:hidden"
              aria-label="Open navigation sidebar"
            >
              <Menu className="w-5 h-5 text-gray-500" />
            </button>
            <h1 className="text-xl font-black text-black" style={{ fontFamily: '"Elms Sans", sans-serif' }}>
              {currentTab === 'queue' 
                ? 'Triage Workspace' 
                : currentTab === 'analytics' 
                ? 'Metrics & Trends' 
                : 'Workspace Settings'}
            </h1>
          </div>
        </header>

        {/* Tab switcher renderer */}
        <div className="flex-1 flex overflow-hidden min-w-0">
          {currentTab === 'queue' ? (
            
            // Queue View: Left List, Right Inspector
            <div className="flex-1 flex overflow-hidden min-w-0 relative">
              
              {/* Left Feed Column */}
              <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {isError ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
                    <ShieldAlert className="w-10 h-10 text-accent-bug" />
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-text-primary">Feed Load Failure</h3>
                      <p className="text-xs text-text-muted max-w-xs">
                        {error?.message || 'Failed to inspect database records.'}
                      </p>
                    </div>
                    <button 
                      onClick={() => queryClient.invalidateQueries({ queryKey: ['feedback'] })}
                      className="inline-flex items-center space-x-1.5 bg-bg-surface border border-border-subtle px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-bg-hover text-text-primary"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Retry Connection</span>
                    </button>
                  </div>
                ) : (
                  <FeedbackList
                    items={data?.items || []}
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                    search={search}
                    onSearchChange={setSearch}
                    categoryFilter={categoryFilter}
                    onCategoryChange={handleFilterChange(setCategoryFilter)}
                    statusFilter={statusFilter}
                    onStatusChange={handleFilterChange(setStatusFilter)}
                    sentimentFilter={sentimentFilter}
                    onSentimentChange={handleFilterChange(setSentimentFilter)}
                    page={page}
                    onPageChange={setPage}
                    total={data?.total || 0}
                    limit={limit}
                    isLoading={isLoading && !isPlaceholderData}
                  />
                )}
              </div>

              {/* Right Detail Panel Column */}
              {selectedId && (
                <div className="fixed inset-y-0 right-0 z-30 md:static md:z-0 md:flex flex-col h-full shadow-2xl md:shadow-none">
                  {/* Backdrop on mobile details click */}
                  <div 
                    className="fixed inset-0 bg-black/60 md:hidden z-10 backdrop-blur-sm"
                    onClick={() => setSelectedId(null)}
                  />
                  <div className="relative z-20 h-full">
                    <FeedbackDetail
                      id={selectedId}
                      onClose={() => setSelectedId(null)}
                    />
                  </div>
                </div>
              )}

            </div>
          ) : currentTab === 'analytics' ? (
            // Metrics Analytics View
            <AnalyticsView />
          ) : (
            // Settings Configurations View
            <SettingsView />
          )}
        </div>

      </div>

    </div>
  );
}
