'use client';

import React, { useState, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Lock, 
  User, 
  Loader2, 
  AlertCircle, 
  ArrowRight,
  Shield,
  Eye,
  EyeOff,
  Keyboard
} from 'lucide-react';

const loginFormSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters long'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isCapsLockOn, setIsCapsLockOn] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const redirectTarget = searchParams.get('redirect') || '/admin';
  const isSessionExpired = searchParams.get('expired') === 'true';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.getModifierState) {
      setIsCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  const onSubmit = async (values: LoginFormValues) => {
    setIsSubmitting(true);
    setApiError(null);

    try {
      const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error?.message || 'Invalid username or password.');
      }

      router.push(redirectTarget);
      router.refresh();
    } catch (err: any) {
      setApiError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-6 md:p-12 bg-gray-50 selection:bg-black selection:text-white">
      {/* Top Branding */}
      <nav className="flex justify-between items-center max-w-4xl w-full mx-auto mb-12">
        <a 
          href="/" 
          className="flex items-center space-x-2 text-2xl font-bold tracking-tight text-black hover:opacity-80 transition-opacity"
          style={{ fontFamily: '"Zen Dots", sans-serif' }}
        >
          <span>FeedbackFlow.</span>
        </a>
      </nav>

      {/* Main card */}
      <main className="flex-1 flex items-center justify-center max-w-md w-full mx-auto">
        <div className="w-full bg-white p-8 md:p-10 rounded-[1.5rem] shadow-2xl border border-gray-200 animate-scale-up space-y-8 relative z-20">
          
          <div className="space-y-3 text-center md:text-left">
            <h1 className="text-3xl font-black tracking-tight text-black" style={{ fontFamily: '"Elms Sans", sans-serif' }}>
              Welcome back
            </h1>
            <p className="text-sm text-gray-600 font-medium">
              Sign in to manage and prioritize customer feedback.
            </p>
          </div>

          {/* Session Expired Notice */}
          {isSessionExpired && !apiError && (
            <div className="p-3 bg-accent-neutral-bg border border-accent-neutral/20 text-accent-neutral rounded-lg text-xs flex items-center space-x-2 animate-fade-in" role="alert">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>Your session expired. Please sign in again.</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            
            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest">ADMIN USERNAME</label>
              <div className="relative">
                <User className="absolute left-3 top-3.5 w-4 h-4 text-text-dim" />
                <input
                  type="text"
                  placeholder="admin"
                  disabled={isSubmitting}
                  {...register('username')}
                  className={`w-full bg-white border-2 rounded-xl py-3 pl-11 pr-4 text-sm font-medium text-black placeholder:text-gray-400 focus:border-black focus:ring-1 focus:ring-black transition-all outline-none shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${
                    errors.username ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-200'
                  }`}
                  aria-invalid={!!errors.username}
                />
              </div>
              {errors.username && (
                <p className="text-xs text-accent-bug flex items-center space-x-1" role="alert">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{errors.username.message}</span>
                </p>
              )}
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest">PASSWORD</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 w-4 h-4 text-text-dim" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  disabled={isSubmitting}
                  {...register('password')}
                  onKeyDown={handleKeyDown}
                  onKeyUp={handleKeyDown}
                  className={`w-full bg-white border-2 rounded-xl py-3 pl-11 pr-12 text-sm font-medium text-black placeholder:text-gray-400 focus:border-black focus:ring-1 focus:ring-black transition-all outline-none shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${
                    errors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-200'
                  }`}
                  aria-invalid={!!errors.password}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isSubmitting}
                  className="absolute right-3 top-3.5 text-text-dim hover:text-text-primary focus:outline-none transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Caps Lock Warning */}
              {isCapsLockOn && (
                <p className="text-[10px] text-accent-neutral flex items-center space-x-1 font-mono" role="status">
                  <Keyboard className="w-3 h-3" />
                  <span>Caps Lock is enabled.</span>
                </p>
              )}

              {errors.password && (
                <p className="text-xs text-accent-bug flex items-center space-x-1" role="alert">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{errors.password.message}</span>
                </p>
              )}
            </div>

            {/* Global API Auth Errors */}
            {apiError && (
              <div className="p-3 bg-accent-bug-bg border border-accent-bug/20 text-accent-bug rounded-lg text-xs flex items-center space-x-2 animate-fade-in" role="alert">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{apiError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center space-x-2 bg-black text-white font-bold text-sm py-3.5 rounded-xl shadow-lg hover:bg-gray-900 hover:scale-[1.02] active:scale-[0.98] transition-all duration-150 border border-black disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center">
            <a 
              href="/"
              className="text-xs font-mono text-text-muted hover:text-text-primary transition-colors inline-flex items-center space-x-1.5"
            >
              <span>← Back to public feedback portal</span>
            </a>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-4xl w-full mx-auto mt-12 pt-6 border-t border-border-subtle text-center text-[10px] font-mono text-text-dim flex flex-col md:flex-row justify-between items-center gap-4">
        <div>WORKSTATION IDENTITY PROTECTION ACTIVE</div>
        <div>© 2026 FeedbackFlow. Admin System.</div>
      </footer>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-bg-base text-text-primary">
        <Loader2 className="w-8 h-8 animate-spin text-accent-feature" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
