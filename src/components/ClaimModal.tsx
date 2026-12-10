// src/components/ClaimModal.tsx
import React, { useState } from 'react';
import { Item } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { X, CheckCircle, AlertCircle, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ClaimModalProps {
  item: Item;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ClaimModal: React.FC<ClaimModalProps> = ({ item, isOpen, onClose, onSuccess }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [proof, setProof] = useState('');
  const [contactNumber, setContactNumber] = useState(user?.phone || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentUserId = user ? String(user.id || (user as any)._id || '') : '';
  const itemOwnerId = String(item.userId || (item as any).reporterId || '');
  const isOwner = Boolean(currentUserId && itemOwnerId && currentUserId === itemOwnerId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !user) {
      navigate('/login');
      return;
    }

    if (isOwner) {
      setError('You cannot claim your own reported item.');
      return;
    }

    if (!proof.trim()) {
      setError('Please provide specific proof or identifying details to verify ownership.');
      return;
    }

    const cleanPhone = contactNumber.trim();
    if (!cleanPhone || !/^[+]?[0-9\s\-()]{7,15}$/.test(cleanPhone)) {
      setError('Please provide a valid contact number (7-15 digits) so the finder can contact you.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.createClaim(item.id, proof.trim(), cleanPhone, user);
      if (res.success) {
        setSuccessMsg('Your claim request has been sent to the finder! You can track this in your dashboard.');
        setTimeout(() => {
          onSuccess();
        }, 1500);
      } else {
        setError(res.message || 'Failed to submit claim.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while submitting claim.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-2.5 mb-4">
          <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 leading-none">
              THIS MIGHT BE MINE
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Submit a verification claim for: <span className="font-semibold text-slate-800">{item.itemName}</span>
            </p>
          </div>
        </div>

        {/* Feedback Messages */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1">
              <p>{error}</p>
              {(error.toLowerCase().includes('unauthorized') ||
                error.toLowerCase().includes('token') ||
                error.toLowerCase().includes('expired') ||
                error.toLowerCase().includes('session')) && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate('/login', { state: { from: `/item/${item.id}` } });
                    }}
                    className="inline-flex items-center space-x-1 font-bold text-blue-700 underline hover:text-blue-900 cursor-pointer"
                  >
                    <span>Sign In to Continue &rarr;</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 flex items-start space-x-2">
            <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {!isAuthenticated ? (
          <div className="py-4 text-center space-y-3">
            <p className="text-xs text-slate-600">
              You must be logged in with your college student account to claim found items.
            </p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-5 py-2.5 bg-blue-600 text-white text-xs font-semibold rounded-xl hover:bg-blue-700"
            >
              Sign In to Continue
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Proof &amp; Identifying Details <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                value={proof}
                onChange={(e) => setProof(e.target.value)}
                placeholder="Describe details only the genuine owner would know (e.g., lock screen wallpaper, specific scratches, unique items inside the bag/wallet, serial numbers, password patterns, or specific markings)."
                className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
              <p className="text-[11px] text-slate-500 mt-1">
                The finder will review your proof details to verify and arrange safe return on campus.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your Contact Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                id="claim-contact-number"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                placeholder="e.g. +91 98765 43210 or 9876543210"
                className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
              <p className="text-[11px] text-slate-500 mt-1">
                This number will be shared privately with the finder so they can arrange the return.
              </p>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-600">
              <p className="font-semibold text-slate-800">Your Claimant Info:</p>
              <p className="text-[11px] mt-0.5">Name: {user.name} &bull; Email: {user.email}</p>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                id="submit-claim-btn"
                className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shadow-xs disabled:opacity-50"
              >
                {loading ? 'Submitting Claim...' : 'Submit Claim'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
