// src/pages/admin/AdminFlagsPage.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { FlaggedReport } from '../../types';
import {
  Flag,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
  Trash2,
  ShieldAlert
} from 'lucide-react';

export const AdminFlagsPage: React.FC = () => {
  const [flags, setFlags] = useState<FlaggedReport[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFlags = async () => {
    setLoading(true);
    try {
      const data = await api.admin.getFlags();
      setFlags(data);
    } catch (err) {
      console.error('Error fetching flags:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlags();
  }, []);

  const handleUpdateStatus = async (flagId: string, status: 'reviewed' | 'dismissed' | 'actioned') => {
    try {
      await api.admin.updateFlagStatus(flagId, status);
      await fetchFlags();
    } catch (err: any) {
      alert('Error updating report status.');
    }
  };

  const handleDeleteFlaggedItem = async (itemId: string, flagId: string) => {
    if (!window.confirm('Delete the flagged listing and mark report as actioned?')) return;
    try {
      await api.deleteItem(itemId);
      await api.admin.updateFlagStatus(flagId, 'actioned');
      await fetchFlags();
    } catch (err: any) {
      alert('Error processing action.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
            <Flag className="w-7 h-7 text-rose-600" />
            <span>Community Flagged Reports</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review suspicious, fraudulent, or inappropriate listings flagged by campus students.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-xs text-slate-500">
          Loading flagged reports...
        </div>
      ) : flags.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <ShieldAlert className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800">Clean Queue</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            There are currently no flagged or reported listings pending administrative review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {flags.map((flag) => (
            <div
              key={flag.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span className="font-bold text-xs text-slate-900">Reason: {flag.reason}</span>
                </div>

                <div className="flex items-center space-x-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      flag.status === 'dismissed'
                        ? 'bg-slate-100 text-slate-600'
                        : flag.status === 'actioned'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {flag.status}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {new Date(flag.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="text-xs space-y-1">
                <p className="text-slate-700">
                  <strong className="text-slate-900">Reporter:</strong> {flag.reportedByName || 'Student'} &bull; <strong className="text-slate-900">Target Item ID:</strong> {flag.itemId}
                </p>
                {flag.details && (
                  <p className="p-3 bg-slate-50 rounded-xl text-slate-600 italic border border-slate-100">
                    "{flag.details}"
                  </p>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2">
                <Link
                  to={`/item/${flag.itemId}`}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Inspect Item</span>
                </Link>

                {flag.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(flag.id, 'dismissed')}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-semibold"
                    >
                      Dismiss Flag
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFlaggedItem(flag.itemId, flag.id)}
                      className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center space-x-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Listing</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
