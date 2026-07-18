'use client';

import React from 'react';
import { 
  Shield, 
  Inbox, 
  Settings, 
  LogOut,
  ChevronRight,
  Menu,
  X,
  BarChart2
} from 'lucide-react';

interface SidebarProps {
  currentTab: 'queue' | 'analytics' | 'settings';
  onTabChange: (tab: 'queue' | 'analytics' | 'settings') => void;
  onLogout: () => void;
  isLoggingOut: boolean;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({
  currentTab,
  onTabChange,
  onLogout,
  isLoggingOut,
  isOpen,
  onClose,
}: SidebarProps) {
  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 md:hidden backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between border-r border-border-subtle bg-bg-surface p-6 transition-transform duration-300 md:static md:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="space-y-8">
          {/* Header Brand */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span style={{ fontFamily: '"Zen Dots", sans-serif' }} className="text-xl tracking-tight text-black">FeedbackFlow.</span>
            </div>
            <button 
              onClick={onClose}
              className="rounded p-1 hover:bg-bg-hover md:hidden"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4 text-text-muted" />
            </button>
          </div>

          {/* Navigation Menu */}
          <nav className="space-y-2" aria-label="Main administration navigation">
            <button
              onClick={() => {
                onTabChange('queue');
                onClose();
              }}
              className={`flex w-full items-center justify-between rounded-xl py-2.5 px-3 text-sm font-bold transition-all border-2 ${
                currentTab === 'queue'
                  ? 'bg-black border-black text-white shadow-md scale-[1.02]'
                  : 'bg-white border-gray-200 text-gray-700 hover:border-gray-400 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Inbox className="w-4 h-4" />
                <span>Feedback Queue</span>
              </div>
              <ChevronRight className={`w-3.5 h-3.5 ${currentTab === 'queue' ? 'text-white/80' : 'text-gray-400'}`} />
            </button>

            <button
              onClick={() => {
                onTabChange('analytics');
                onClose();
              }}
              className={`flex w-full items-center justify-between rounded-xl py-2.5 px-3 text-sm font-bold transition-all border-2 ${
                currentTab === 'analytics'
                  ? 'bg-black border-black text-white shadow-md scale-[1.02]'
                  : 'bg-white border-gray-200 text-gray-700 hover:border-gray-400 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <BarChart2 className="w-4 h-4" />
                <span>Metrics Trends</span>
              </div>
              <ChevronRight className={`w-3.5 h-3.5 ${currentTab === 'analytics' ? 'text-white/80' : 'text-gray-400'}`} />
            </button>

            <button
              onClick={() => {
                onTabChange('settings');
                onClose();
              }}
              className={`flex w-full items-center justify-between rounded-xl py-2.5 px-3 text-sm font-bold transition-all border-2 ${
                currentTab === 'settings'
                  ? 'bg-black border-black text-white shadow-md scale-[1.02]'
                  : 'bg-white border-gray-200 text-gray-700 hover:border-gray-400 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Settings className="w-4 h-4" />
                <span>Workspace Settings</span>
              </div>
              <ChevronRight className={`w-3.5 h-3.5 ${currentTab === 'settings' ? 'text-white/80' : 'text-gray-400'}`} />
            </button>
          </nav>
        </div>

        {/* Footer Admin Action Block */}
        <div className="space-y-4 border-t border-gray-200 pt-6">
          <div className="flex items-center space-x-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-white shadow-md">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-black">Workspace Admin</div>
              <div className="text-[10px] font-bold text-gray-500 uppercase">FeedbackFlow Node</div>
            </div>
          </div>

          <button
            onClick={onLogout}
            disabled={isLoggingOut}
            className="flex w-full items-center justify-center space-x-2 rounded-xl border-2 border-gray-200 bg-white py-2.5 text-xs font-bold text-gray-700 hover:border-gray-400 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isLoggingOut ? 'Signing out...' : 'Sign Out'}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
