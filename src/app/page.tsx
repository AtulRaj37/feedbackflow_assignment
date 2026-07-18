'use client';

import React, { useState, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  Bug, 
  Sparkles, 
  HelpCircle, 
  FileText, 
  CheckCircle, 
  ArrowRight, 
  Lock, 
  User, 
  Mail,
  Loader2,
  AlertCircle,
  Copy,
  Check,
  FileCode,
  ShieldCheck
} from 'lucide-react';

// Client-side form validation schema
const feedbackFormSchema = z.object({
  name: z.string().optional(),
  anonymous: z.boolean().default(false),
  email: z.string().email('Please enter a valid email address').optional().or(z.literal('')),
  category: z.enum(['bug', 'feature', 'inquiry', 'other'], {
    errorMap: () => ({ message: 'Please select a feedback category' }),
  }),
  rating: z.number().min(1, 'Please select a rating (1 to 5)').max(5),
  title: z.string().min(3, 'Title must be at least 3 characters long').max(100, 'Title must not exceed 100 characters'),
  comment: z.string().min(10, 'Feedback must be at least 10 characters long').max(2000, 'Feedback must not exceed 2000 characters'),
}).refine((data) => {
  if (!data.anonymous && (!data.email || data.email.trim() === '')) {
    return false;
  }
  return true;
}, {
  message: 'Contact email is required unless submitting anonymously',
  path: ['email'],
});

type FeedbackFormValues = z.infer<typeof feedbackFormSchema>;

export default function PublicFeedbackPage() {
  const [step, setStep] = useState<'hero' | 'form' | 'success'>('hero');
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackFormSchema),
    defaultValues: {
      name: '',
      anonymous: false,
      email: '',
      category: undefined,
      rating: 0,
      title: '',
      comment: '',
    },
  });

  const selectedCategory = watch('category');
  const selectedRating = watch('rating');
  const isAnonymous = watch('anonymous');
  const commentText = watch('comment') || '';

  // Form submission handler
  const onSubmit = async (values: FeedbackFormValues) => {
    setIsSubmitting(true);
    setApiError(null);

    try {
      const response = await fetch('/api/v1/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          category: values.category,
          rating: values.rating,
          title: values.title,
          comment: values.comment,
          reporterName: values.anonymous ? '' : values.name,
          reporterEmail: values.anonymous ? '' : values.email,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error?.message || 'Failed to submit feedback.');
      }

      setSubmissionId(result.data.id);
      setStep('success');
    } catch (err: any) {
      setApiError("We couldn't submit your feedback. Please try again in a moment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyId = () => {
    if (submissionId) {
      navigator.clipboard.writeText(submissionId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleReset = () => {
    reset();
    setStep('form');
    setSubmissionId(null);
    setApiError(null);
  };

  return (
    <div className="min-h-screen bg-white relative overflow-x-hidden flex flex-col pt-4 md:pt-6 px-6">
      
      {/* Navbar Branding */}
      <nav className="flex justify-between items-center max-w-6xl w-full mx-auto mb-10 z-10 px-4">
        <div className="flex items-center space-x-2">
          <span style={{ fontFamily: '"Zen Dots", sans-serif' }} className="text-2xl tracking-tight text-black">FeedbackFlow.</span>
        </div>
        <div className="flex items-center space-x-3">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 border border-gray-100 px-2.5 py-1 rounded-md">Customer Portal</span>
          <a 
            href="/login" 
            className="text-xs font-bold text-white px-4 py-2 rounded-full bg-black shadow-md hover:bg-gray-900 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            Admin Panel
          </a>
        </div>
      </nav>

      {/* Main Container */}
      <main className="w-full max-w-6xl mx-auto px-4 relative flex-1 flex flex-col justify-center my-8">
        
        {/* Step 1: Landing / Hero */}
        {step === 'hero' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center max-w-6xl mx-auto w-full">
            {/* Left Column: Copy & CTAs */}
            <div className="lg:col-span-5 space-y-8 relative z-10">
              <div className="space-y-5">
                <h1 className="text-5xl lg:text-6xl font-black tracking-tight text-black leading-[1.1]" style={{ fontFamily: '"Elms Sans", sans-serif' }}>
                  Collect customer feedback <br className="hidden lg:block"/> effortlessly.
                </h1>
                <p className="text-lg text-gray-600 font-medium leading-relaxed max-w-md" style={{ fontFamily: '"Elms Sans", sans-serif' }}>
                  A simple, powerful platform to gather and prioritize feedback from your users in real-time.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 pt-2">
                <button
                  onClick={() => setStep('form')}
                  className="inline-flex items-center justify-center space-x-2 bg-black text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-xl hover:bg-gray-900 hover:scale-[1.02] active:scale-[0.98] transition-all duration-150 border border-black w-full sm:w-auto"
                >
                  <span>Drop your feedback</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>
                <a 
                  href="/api/v1/docs"
                  target="_blank"
                  className="inline-flex items-center justify-center space-x-2 bg-white text-black font-bold text-sm px-6 py-3.5 rounded-xl shadow-sm border-2 border-gray-200 hover:border-gray-400 hover:bg-gray-50 transition-all cursor-pointer w-full sm:w-auto"
                >
                  <FileText className="w-4 h-4 opacity-50" />
                  <span>View Documentation</span>
                </a>
              </div>
            </div>

            {/* Right Column: Fake Product UI/Visual */}
            <div className="lg:col-span-7 relative z-10 hidden lg:block perspective-1000 pl-4">
              <div className="bg-white border-2 border-gray-200 p-2 rounded-[2rem] shadow-2xl relative transform rotate-y-[-2deg] rotate-x-[1deg] w-full">
                <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-inner">
                  {/* Top bar */}
                  <div className="h-14 border-b border-gray-200 bg-gray-50 flex items-center px-5 justify-between">
                    <div className="flex space-x-2">
                      <div className="w-3 h-3 rounded-full bg-red-400"></div>
                      <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                      <div className="w-3 h-3 rounded-full bg-green-400"></div>
                    </div>
                    <div className="h-8 w-64 bg-white border border-gray-200 rounded-lg flex items-center px-3 shadow-sm">
                      <div className="w-3 h-3 rounded-full bg-gray-300 mr-3"></div>
                      <div className="w-24 h-1.5 bg-gray-200 rounded-full"></div>
                    </div>
                  </div>
                  {/* Dashboard body */}
                  <div className="p-6 space-y-6 bg-gray-50/50">
                    {/* Metric cards */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white p-5 rounded-2xl border-2 border-gray-200 shadow-sm">
                        <div className="text-xs text-gray-500 font-black uppercase tracking-widest mb-1">Open Issues</div>
                        <div className="text-4xl font-black text-black">124</div>
                      </div>
                      <div className="bg-white p-5 rounded-2xl border-2 border-gray-200 shadow-sm">
                        <div className="text-xs text-gray-500 font-black uppercase tracking-widest mb-1">Avg Resolution</div>
                        <div className="text-4xl font-black text-black">4.2h</div>
                      </div>
                    </div>
                    
                    {/* List */}
                    <div className="bg-white border-2 border-gray-200 rounded-2xl shadow-sm overflow-hidden">
                      <div className="p-5 border-b border-gray-100 flex items-center justify-between hover:bg-gray-50">
                         <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex-shrink-0 shadow-sm border border-black/10"></div>
                            <div className="min-w-0">
                              <div className="text-base font-black text-black truncate">API Rate Limit Exceeded</div>
                              <div className="text-xs text-gray-500 font-bold mt-1 truncate">Reported by Rahul M.</div>
                            </div>
                         </div>
                         <div className="flex items-center space-x-1.5 bg-black px-3 py-1.5 rounded-lg text-white font-black shadow-md">
                            <span className="text-[10px] uppercase tracking-wider text-gray-400">Pri</span>
                            <span className="text-sm">5</span>
                         </div>
                      </div>
                      <div className="p-5 flex items-center justify-between hover:bg-gray-50">
                         <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-rose-400 to-orange-400 flex-shrink-0 shadow-sm border border-black/10"></div>
                            <div className="min-w-0">
                              <div className="text-base font-black text-black truncate">Dark Mode Toggle Bug</div>
                              <div className="text-xs text-gray-500 font-bold mt-1 truncate">Reported by Priya S.</div>
                            </div>
                         </div>
                         <div className="flex items-center space-x-1.5 bg-white border-2 border-gray-200 px-3 py-1.5 rounded-lg text-black font-black">
                            <span className="text-[10px] uppercase tracking-wider text-gray-500">Pri</span>
                            <span className="text-sm">3</span>
                         </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Public Triage Form */}
        {step === 'form' && (
          <div className="w-full max-w-xl mx-auto bg-white border border-gray-200 p-4 md:p-5 rounded-[1.25rem] shadow-2xl animate-scale-up relative z-20">
            <div className="mb-4 space-y-1 border-b border-gray-100 pb-3">
              <h2 className="text-xl font-black text-black" style={{ fontFamily: '"Elms Sans", sans-serif' }}>Submit Feedback</h2>
              <p className="text-xs text-gray-600 font-medium">Describe the issue or feature you&apos;d like to see. We read every submission.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              
              {/* Category Selection */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider text-gray-800 uppercase">
                  CATEGORY *
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { id: 'bug', label: 'Bug Alert', icon: Bug, color: 'text-accent-bug border-accent-bug/20 hover:bg-accent-bug-bg' },
                    { id: 'feature', label: 'Feature', icon: Sparkles, color: 'text-accent-feature border-accent-feature/20 hover:bg-accent-feature-bg' },
                    { id: 'inquiry', label: 'Inquiry', icon: HelpCircle, color: 'text-accent-neutral border-accent-neutral/20 hover:bg-accent-neutral-bg' },
                    { id: 'other', label: 'General', icon: FileText, color: 'text-zinc-500 border-zinc-200/50 hover:bg-bg-hover' },
                  ].map((cat) => {
                    const Icon = cat.icon;
                    const isSelected = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setValue('category', cat.id as any, { shouldValidate: true })}
                        className={`flex flex-col items-center justify-center py-2 rounded-xl transition-all duration-200 gap-1 border-2 ${
                          isSelected ? 'bg-black text-white border-black shadow-lg scale-[1.02]' : 'bg-white border-gray-200 text-gray-700 hover:border-gray-400 hover:bg-gray-50'
                        }`}
                        aria-pressed={isSelected}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-medium">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
                {errors.category && (
                  <p className="text-xs text-accent-bug flex items-center space-x-1.5" role="alert">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.category.message}</span>
                  </p>
                )}
              </div>

              {/* Rating Selector */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider text-gray-800 uppercase">
                  PRIORITY RATING *
                </label>
                <div className="flex items-center space-x-3" role="radiogroup" aria-label="Priority rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setValue('rating', star, { shouldValidate: true })}
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-200 border-2 ${
                        selectedRating >= star
                          ? 'bg-black border-black text-white shadow-md scale-105'
                          : 'bg-white border-gray-200 text-gray-600 hover:border-gray-400'
                      }`}
                      aria-label={`Rate ${star} out of 5`}
                    >
                      {star}
                    </button>
                  ))}
                </div>
                {errors.rating && (
                  <p className="text-xs text-accent-bug flex items-center space-x-1.5" role="alert">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.rating.message}</span>
                  </p>
                )}
              </div>

              {/* Anonymous Toggle */}
              <div className="flex items-center justify-between p-2 bg-gray-50 border border-gray-200 rounded-xl">
                <div className="flex items-center space-x-3">
                  <Lock className="w-5 h-5 text-gray-700" />
                  <div>
                    <label htmlFor="anonymous-toggle" className="text-sm font-bold text-black block cursor-pointer">
                      Submit anonymously
                    </label>
                    <span className="text-xs font-medium text-gray-600 block">Hide name and email details from records.</span>
                  </div>
                </div>
                <input
                  id="anonymous-toggle"
                  type="checkbox"
                  {...register('anonymous')}
                  className="w-4 h-4 rounded border-gray-300 bg-white text-black focus:ring-black cursor-pointer"
                />
              </div>

              {/* Contact Metadata Block (Slide Out if Anonymous) */}
              {!isAnonymous && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-fade-in">
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold tracking-wider text-gray-800 uppercase">NAME</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                      <input
                        type="text"
                        placeholder="Your name"
                        {...register('name')}
                        className="w-full bg-white border-2 border-gray-200 rounded-xl py-1.5 pl-9 pr-3 text-sm font-medium text-black placeholder:text-gray-400 focus:border-black focus:ring-1 focus:ring-black transition-all outline-none shadow-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold tracking-wider text-gray-800 uppercase">EMAIL ADDRESS *</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                      <input
                        type="email"
                        placeholder="you@example.com"
                        {...register('email')}
                        className={`w-full bg-white border-2 rounded-xl py-1.5 pl-9 pr-3 text-sm font-medium text-black placeholder:text-gray-400 focus:ring-1 focus:ring-black transition-all outline-none shadow-sm ${
                          errors.email ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-black'
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-xs text-accent-bug flex items-center space-x-1.5" role="alert">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{errors.email.message}</span>
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Title Input */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider text-gray-800 uppercase">TITLE *</label>
                <input
                  type="text"
                  placeholder="Summarize the core concern"
                  {...register('title')}
                  className={`w-full bg-white border-2 rounded-xl px-3 py-1.5 text-sm font-medium text-black placeholder:text-gray-400 focus:ring-1 focus:ring-black transition-all outline-none shadow-sm ${
                    errors.title ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-black'
                  }`}
                />
                {errors.title && (
                  <p className="text-xs text-accent-bug flex items-center space-x-1.5" role="alert">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.title.message}</span>
                  </p>
                )}
              </div>

              {/* Comment Textarea */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="block text-[11px] font-bold tracking-wider text-gray-800 uppercase">DESCRIPTION *</label>
                  <span className="text-[10px] font-bold text-gray-500">{commentText.length} / 2000</span>
                </div>
                <textarea
                  rows={2}
                  placeholder="What's on your mind?"
                  {...register('comment')}
                  className={`w-full bg-white border-2 rounded-xl px-3 py-1.5 text-sm font-medium text-black placeholder:text-gray-400 focus:ring-1 focus:ring-black transition-all outline-none resize-none shadow-sm ${
                    errors.comment ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-black'
                  }`}
                />
                {errors.comment && (
                  <p className="text-xs text-accent-bug flex items-center space-x-1.5" role="alert">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.comment.message}</span>
                  </p>
                )}
              </div>

              {/* API Submit Errors */}
              {apiError && (
                <div className="p-3.5 bg-accent-bug-bg border border-accent-bug/15 text-accent-bug rounded-lg text-xs flex items-center space-x-2 animate-fade-in" role="alert">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{apiError}</span>
                </div>
              )}

              {/* Submit Buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-gray-200 mt-1">
                <button
                  type="button"
                  onClick={() => setStep('hero')}
                  className="text-[11px] font-bold text-gray-500 hover:text-black transition-colors py-1"
                >
                  ← Back to landing
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center space-x-2 bg-black text-white font-bold text-sm px-6 py-2 rounded-xl shadow-lg hover:bg-gray-900 hover:scale-[1.02] active:scale-[0.98] transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed border-2 border-transparent"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <span>Submit Feedback</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step 3: Success State */}
        {step === 'success' && (
          <div className="w-full max-w-md mx-auto bg-white border border-gray-200 p-8 md:p-10 rounded-[1.25rem] shadow-2xl text-center animate-scale-up relative z-20">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-2xl font-black text-black mb-3" style={{ fontFamily: '"Elms Sans", sans-serif' }}>
              Feedback Captured.
            </h3>
            <p className="text-sm text-gray-600 mb-8 font-medium">
              Your insights have been securely transmitted to our triage queue. Our product team is already on it.
            </p>
            
            {submissionId && (
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-8 text-left relative group">
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                  Trace ID
                </div>
                <div className="font-mono text-sm text-black break-all font-bold">
                  {submissionId}
                </div>
                <button 
                  onClick={handleCopyId}
                  className="absolute top-4 right-4 p-2 bg-white border border-gray-200 rounded-lg text-gray-500 hover:text-black hover:border-black transition-colors shadow-sm"
                  title="Copy Trace ID"
                >
                  {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            )}

            <button
              onClick={handleReset}
              className="w-full bg-black text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-lg hover:bg-gray-900 hover:scale-[1.02] active:scale-[0.98] transition-all border border-black"
            >
              Return to Platform
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full max-w-5xl mx-auto mt-auto pt-4 border-t border-zinc-200 flex flex-col md:flex-row justify-between items-center text-[10px] text-zinc-400 gap-2 z-10 pb-4">
        <div>FeedbackFlow</div>
        <div>Customer Feedback Intelligence Platform</div>
        <div>© 2026 FeedbackFlow. All rights reserved.</div>
      </footer>
    </div>
  );
}


