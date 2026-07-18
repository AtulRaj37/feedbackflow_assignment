'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Database, 
  Cpu, 
  Clock, 
  Activity, 
  RefreshCw, 
  Trash2, 
  ShieldAlert, 
  CheckCircle,
  Loader2,
  Server
} from 'lucide-react';

interface HealthData {
  status: string;
  database: string;
  uptime: number;
  memory: {
    rss: number;
    heapTotal: number;
    heapUsed: number;
    external: number;
  };
  timestamp: string;
}

export default function SettingsView() {
  const queryClient = useQueryClient();
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);
  const [cacheMessage, setCacheMessage] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState('');

  // Local Server Time ticker
  useEffect(() => {
    setCurrentTime(new Date().toLocaleTimeString());
    const interval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Query: Poll health endpoints every 5 seconds for diagnostic status
  const { data: health, isLoading: isHealthLoading } = useQuery<HealthData>({
    queryKey: ['admin-health'],
    queryFn: async () => {
      const res = await fetch('/api/v1/health');
      const result = await res.json();
      return result.data;
    },
    refetchInterval: 5000,
  });

  // Mutation: Reset demo database items
  const resetMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/v1/admin/reset', {
        method: 'POST',
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error?.message || 'Failed to reset demo data.');
      }
      return result.data;
    },
    onSuccess: () => {
      setShowConfirmReset(false);
      setResetSuccess('Demo database reset successfully. Feed is now populated with clean samples.');
      
      // Invalidate all query caches instantly to reload dashboards
      queryClient.invalidateQueries();

      // Clear success alert after 5 seconds
      setTimeout(() => setResetSuccess(null), 5000);
    },
    onError: (err: any) => {
      alert(err.message || 'Error occurred during reset.');
    }
  });

  // Clear analytics and feed cache
  const handleClearCache = () => {
    queryClient.invalidateQueries();
    setCacheMessage('Triage queue and analytics caches refreshed successfully.');
    setTimeout(() => setCacheMessage(null), 4000);
  };

  // Helper: Format uptime in hours, minutes, seconds
  const formatUptime = (secondsNum: number) => {
    const h = Math.floor(secondsNum / 3600);
    const m = Math.floor((secondsNum % 3600) / 60);
    const s = Math.floor(secondsNum % 60);
    return `${h}h ${m}m ${s}s`;
  };

  // Helper: Format memory in MB
  const formatMemory = (bytes: number) => {
    return `${Math.round(bytes / 1024 / 1024)} MB`;
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-12 space-y-8 animate-fade-in">
      
      {/* 1. Header Section */}
      <div className="space-y-1.5 border-b-2 border-gray-100 pb-4">
        <h2 className="text-2xl font-black text-black tracking-tight" style={{ fontFamily: '"Elms Sans", sans-serif' }}>Workspace Configurations</h2>
        <p className="text-xs font-medium text-gray-500">Manage system logs, database states, and active cache pipelines.</p>
      </div>

      {/* 2. System Information Section */}
      <div className="space-y-4">
        <h3 className="text-[10px] font-bold tracking-wider text-gray-500 uppercase flex items-center space-x-1.5" style={{ fontFamily: '"Elms Sans", sans-serif' }}>
          <Server className="w-3.5 h-3.5" />
          <span>DIAGNOSTICS & SYSTEM ENVIRONMENT</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Uptime and Server details */}
          <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 border-b-2 border-gray-100 pb-3 uppercase tracking-wider">
              <span>SERVER RUNTIME</span>
              <Clock className="w-4 h-4" />
            </div>
            <div className="space-y-2 text-xs font-medium">
              <div className="flex justify-between">
                <span className="text-gray-500 font-bold">App Version:</span>
                <span className="font-mono text-black font-bold">1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-bold">Node Env:</span>
                <span className="font-mono text-black font-bold uppercase">
                  {process.env.NODE_ENV || 'production'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-bold">Server Time:</span>
                <span className="font-mono text-black font-bold">{currentTime}</span>
              </div>
            </div>
          </div>

          {/* Database Health Card */}
          <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 border-b-2 border-gray-100 pb-3 uppercase tracking-wider">
              <span>DATABASE DIAGNOSTICS</span>
              <Database className="w-4 h-4" />
            </div>
            <div className="space-y-2 text-xs font-medium">
              <div className="flex justify-between">
                <span className="text-gray-500 font-bold">Database Engine:</span>
                <span className="font-mono text-black font-bold">PostgreSQL</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-bold">Connection Status:</span>
                {isHealthLoading ? (
                  <span className="font-mono text-gray-400 font-bold">polling...</span>
                ) : health?.database === 'connected' ? (
                  <span className="font-mono text-green-600 font-black">CONNECTED</span>
                ) : (
                  <span className="font-mono text-red-600 font-black">DISCONNECTED</span>
                )}
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-bold">System Uptime:</span>
                <span className="font-mono text-black font-bold">
                  {health ? formatUptime(health.uptime) : 'calculating...'}
                </span>
              </div>
            </div>
          </div>

          {/* Resource Load Card */}
          <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 border-b-2 border-gray-100 pb-3 uppercase tracking-wider">
              <span>PROCESS LOAD</span>
              <Cpu className="w-4 h-4" />
            </div>
            <div className="space-y-2 text-xs font-medium">
              <div className="flex justify-between">
                <span className="text-gray-500 font-bold">API Gateway:</span>
                <span className="font-mono text-green-600 font-black">OPERATIONAL</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-bold">RSS Memory:</span>
                <span className="font-mono text-black font-bold">
                  {health ? formatMemory(health.memory.rss) : 'polling...'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-bold">Heap Memory Used:</span>
                <span className="font-mono text-black font-bold">
                  {health ? formatMemory(health.memory.heapUsed) : 'polling...'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Action Controls Section */}
      <div className="space-y-6 pt-4 border-t-2 border-gray-100">
        
        <div className="space-y-4 max-w-xl">
          <h3 className="text-[10px] font-bold tracking-wider text-gray-500 uppercase flex items-center space-x-1.5" style={{ fontFamily: '"Elms Sans", sans-serif' }}>
            <Activity className="w-3.5 h-3.5" />
            <span>WORKSPACE CONTROLS</span>
          </h3>

          {/* Cache clearing control */}
          <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="space-y-1">
              <h4 className="text-sm font-black text-black">Purge Cache Pipelines</h4>
              <p className="text-xs font-medium text-gray-500">
                Clear all query caches mapped under TanStack Query variables. Forces refetching of all queue records.
              </p>
            </div>
            
            {cacheMessage && (
              <div className="p-3 bg-green-50 text-green-700 font-bold border-2 border-green-200 text-xs rounded-xl flex items-center space-x-2 animate-fade-in">
                <CheckCircle className="w-4 h-4" />
                <span>{cacheMessage}</span>
              </div>
            )}

            <button
              onClick={handleClearCache}
              className="inline-flex items-center space-x-1.5 bg-white border-2 border-gray-200 hover:border-black text-black text-xs font-bold px-5 py-2.5 rounded-xl transition-all shadow-sm active:scale-95"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh Workspace Caches</span>
            </button>
          </div>

          {/* Seed reset control */}
          <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="space-y-1">
              <h4 className="text-sm font-black text-black">Reset Demo Datasets</h4>
              <p className="text-xs font-medium text-gray-500">
                Purge all custom customer reviews and note logs. Restores the database state to the 5 default high-fidelity demo reviews.
              </p>
            </div>

            {resetSuccess && (
              <div className="p-3 bg-green-50 text-green-700 font-bold border-2 border-green-200 text-xs rounded-xl flex items-center space-x-2 animate-fade-in">
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                <span>{resetSuccess}</span>
              </div>
            )}

            {showConfirmReset ? (
              <div className="p-4 border-2 border-red-200 bg-red-50 rounded-xl space-y-3.5 animate-fade-in shadow-sm">
                <div className="flex items-center space-x-2 text-red-600 text-xs font-black tracking-wider">
                  <ShieldAlert className="w-4 h-4" />
                  <span>CONFIRM ACTION PRESETS</span>
                </div>
                <p className="text-xs text-red-800 font-medium leading-relaxed">
                  This will delete all custom tickets and logs. It does not delete administrator registry accounts. Are you sure you want to proceed?
                </p>
                <div className="flex space-x-3">
                  <button
                    onClick={() => resetMutation.mutate()}
                    disabled={resetMutation.isPending}
                    className="inline-flex items-center space-x-1.5 bg-red-600 text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-red-700 disabled:opacity-50 shadow-md active:scale-95 transition-all"
                  >
                    {resetMutation.isPending ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    <span>Purge and Reset Database</span>
                  </button>
                  <button
                    onClick={() => setShowConfirmReset(false)}
                    disabled={resetMutation.isPending}
                    className="bg-white border-2 border-gray-200 text-black text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-gray-50 active:scale-95 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowConfirmReset(true)}
                className="inline-flex items-center space-x-1.5 bg-white border-2 border-red-200 hover:border-red-600 text-red-600 text-xs font-bold px-5 py-2.5 rounded-xl transition-all shadow-sm active:scale-95"
              >
                <Trash2 className="w-4 h-4" />
                <span>Restore Demo State</span>
              </button>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
