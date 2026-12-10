// src/pages/ForgotPasswordPage.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { Mail, ArrowLeft, CheckCircle2, AlertCircle, ArrowRight, KeyRound } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [resetLink, setResetLink] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your college email address.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.forgotPassword(email.trim());
      if (res.success) {
        setSuccess(true);
        if (res.resetLink) {
          setResetLink(res.resetLink);
        }
      } else {
        setError(res.message || 'Failed to process request.');
      }
    } catch (err: any) {
      setError(err?.message || 'Error processing request. Ensure the backend is reachable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 bg-slate-50">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
              FB
            </div>
            <span className="font-extrabold text-2xl text-slate-900 tracking-tight">
              FINDBACK
            </span>
          </Link>
          <h2 className="text-lg font-bold text-slate-900">
            Forgot Your Password?
          </h2>
          <p className="text-xs text-slate-500">
            Enter your college email address to receive password reset instructions.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-md space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="space-y-4">
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 space-y-2">
                <div className="flex items-center space-x-2 font-bold text-emerald-900">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Reset Instructions Sent!</span>
                </div>
                <p className="leading-relaxed">
                  If an account is registered with <strong>{email}</strong>, instructions and a secure password reset token have been dispatched.
                </p>
              </div>

              {resetLink && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs space-y-1">
                  <span className="font-bold text-blue-900 flex items-center space-x-1">
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Direct Reset Link (Local Environment):</span>
                  </span>
                  <a
                    href={resetLink}
                    className="text-blue-600 underline break-all font-mono text-[11px] hover:text-blue-800"
                  >
                    {resetLink}
                  </a>
                </div>
              )}

              <div className="pt-2">
                <Link
                  to="/login"
                  className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors flex items-center justify-center space-x-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Return to Sign In</span>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Registered Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    id="forgot-email-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full text-xs p-3 pl-10 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                id="forgot-submit-btn"
                className="w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                <span>{loading ? 'Processing...' : 'Send Reset Link'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center pt-2 text-xs border-t border-slate-100">
                <Link
                  to="/login"
                  className="font-semibold text-slate-600 hover:text-blue-600 flex items-center justify-center space-x-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In</span>
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
