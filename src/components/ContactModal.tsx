// src/components/ContactModal.tsx
import React, { useState } from 'react';
import { Item } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { X, CheckCircle, AlertCircle, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ContactModalProps {
  item: Item;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ item, isOpen, onClose, onSuccess }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [contactInfo, setContactInfo] = useState('');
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
      setError('You cannot send a contact message to yourself.');
      return;
    }

    if (!message.trim()) {
      setError('Please provide a message for the reporter.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.contactReporter(item.id, message.trim(), contactInfo.trim());
      if (res.success) {
        setSuccessMsg('Your message has been sent to the reporter! They will receive a notification.');
        setTimeout(() => {
          if (onSuccess) onSuccess();
          onClose();
        }, 1500);
      } else {
        setError(res.message || 'Failed to send message.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while sending message.');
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
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 leading-none">
              Contact Reporter
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Regarding {item.type === 'lost' ? 'lost' : 'found'} item:{' '}
              <span className="font-semibold text-slate-800">{item.itemName}</span>
            </p>
          </div>
        </div>

        {/* Feedback Messages */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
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
              You must be signed in with your student account to contact the reporter.
            </p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-5 py-2.5 bg-blue-600 text-white text-xs font-semibold rounded-xl hover:bg-blue-700"
            >
              Sign In to Continue
            </button>
          </div>
        ) : isOwner ? (
          <div className="py-4 text-center space-y-3">
            <p className="text-xs text-slate-600">
              You are the reporter of this item. You cannot contact yourself.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your Message <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  item.type === 'lost'
                    ? 'e.g., I may have spotted this item in the student center or with campus security...'
                    : 'e.g., Hello, I believe this might be my item or I have more information...'
                }
                className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                How Reporter Can Reach You Back (Optional)
              </label>
              <input
                type="text"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="e.g., Phone: 9876543210 or Room 204"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                For privacy, your message is sent directly as a notification to the reporter. Personal emails and phones are never displayed on public listings.
              </p>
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
                id="submit-contact-btn"
                className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shadow-xs disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
