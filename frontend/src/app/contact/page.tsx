'use client';

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Mail, MessageSquare, Send, CheckCircle2, Loader2 } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { BottomNav } from '@/components/BottomNav';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Valid email address is required'),
  phone: z.string().trim().max(30).optional(),
  subject: z.string().trim().min(3, 'Subject is required').max(150),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(3000),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const { user } = useAuth();
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
    },
  });

  useEffect(() => {
    if (user) {
      reset((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user, reset]);

  const onSubmit = async (values: ContactFormValues) => {
    try {
      const res = await api.post('/support/contact', {
        ...values,
        source: 'web',
      });
      if (res.data?.success) {
        setSubmitted(true);
        toast.success('Message sent! We will get back to you soon.');
        reset({
          name: user?.name || '',
          email: user?.email || '',
          phone: user?.phone || '',
          subject: '',
          message: '',
        });
      }
    } catch (err: any) {
      toast.error(
        err.response?.data?.error?.message ||
          'Could not send message. Please try again.'
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-[#F8FAFC] flex flex-col pb-20 sm:pb-8">
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8 text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono font-semibold">
            <Mail className="h-3.5 w-3.5" />
            <span>Support &amp; Inquiries</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Contact TutorHub
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
            Have a question about tuition cycles, verification, guardian access, or
            feedback? Send us a message directly.
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-white/[0.08] backdrop-blur-xl shadow-2xl">
          {submitted ? (
            <div className="py-8 text-center space-y-4">
              <CheckCircle2 className="h-12 w-12 text-emerald-400 mx-auto" />
              <h2 className="text-xl font-bold text-white">Message Received</h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
                Thank you for reaching out. Your message has been delivered to our
                support inbox and we&apos;ll reply to your email soon.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Full Name
                  </label>
                  <input
                    {...register('name')}
                    placeholder="Your name"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-950/70 border border-white/[0.08] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-rose-400">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Email Address
                  </label>
                  <input
                    {...register('email')}
                    type="email"
                    placeholder="you@example.com"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-950/70 border border-white/[0.08] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Phone (Optional)
                  </label>
                  <input
                    {...register('phone')}
                    placeholder="017XXXXXXXX"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-950/70 border border-white/[0.08] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Subject
                  </label>
                  <input
                    {...register('subject')}
                    placeholder="Verification / Billing / General Inquiry"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-950/70 border border-white/[0.08] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs text-rose-400">{errors.subject.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Message</span>
                </label>
                <textarea
                  {...register('message')}
                  rows={5}
                  placeholder="Write your message here..."
                  className="w-full p-3.5 rounded-xl bg-slate-950/70 border border-white/[0.08] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 resize-y"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-rose-400">{errors.message.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
