// src/pages/admin/AdminClaimsPage.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Claim } from '../../types';
import {
  ShieldCheck,
  Search,
  Check,
  X,
  ExternalLink,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const AdminClaimsPage: React.FC = () => {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchClaims = async () => {
    setLoading(true);
    try {
      const res = await api.getClaims();
      setClaims(res);
    } catch (err) {
      console.error('Error fetching admin claims:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  const handleUpdateStatus = async (claimId: string, status: 'approved' | 'rejected') => {
    setActionLoading(claimId);
    try {
      await api.updateClaimStatus(claimId, status === 'approved' ? 'accepted' : 'rejected');
      await fetchClaims();
    } catch (err: any) {
      alert(err.message || 'Error updating claim.');
    } finally {
      setActionLoading(null);
    }
  };

  const filteredClaims = filterStatus === 'all'
    ? claims
    : claims.filter((c) => c.status === filterStatus);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
            <ShieldCheck className="w-7 h-7 text-amber-500" />
            <span>Claims &amp; Verification Moderation</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review submitted ownership claims, evaluate proof, and approve or reject return verifications.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 focus:outline-none"
          >
            <option value="all">All Claims ({claims.length})</option>
            <option value="pending">Pending Verification</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Claims List */}
      {loading ? (
        <div className="text-center py-12 text-xs text-slate-500">
          Loading claims database...
        </div>
      ) : filteredClaims.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <ShieldCheck className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800">No claims match the filter</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            When students submit claims with proof descriptions, they will appear here for administrative oversight.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredClaims.map((claim) => (
            <div
              key={claim.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-slate-900">Claim ID:</span>
                    <span className="font-mono text-xs text-slate-600 font-semibold">{claim.id}</span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                    Target Item: <span className="text-blue-600">{claim.itemName}</span>
                  </h3>
                </div>

                <div className="flex items-center space-x-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                      claim.status === 'approved' || claim.status === 'accepted'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : claim.status === 'rejected'
                        ? 'bg-red-100 text-red-800 border border-red-200'
                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {claim.status}
                  </span>
                  <Link
                    to={`/item/${claim.itemId}`}
                    className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg"
                    title="View Item"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-1">
                  <span className="font-bold text-slate-700">Claimant Student:</span>
                  <p className="text-slate-900 font-semibold">{claim.claimantName}</p>
                  <p className="text-slate-500 font-mono">{claim.claimantEmail}</p>
                  <p className="text-slate-400 text-[11px]">
                    Claimed on: {new Date(claim.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="bg-blue-50/50 p-3.5 rounded-xl border border-blue-100 space-y-1">
                  <span className="font-bold text-blue-900">Provided Ownership Proof / Verification Details:</span>
                  <p className="text-slate-800 italic leading-relaxed">
                    "{claim.proofDescription || (claim as any).proof || 'No proof description provided.'}"
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-2 pt-2">
                {claim.status === 'pending' ? (
                  <>
                    <button
                      type="button"
                      disabled={actionLoading === claim.id}
                      onClick={() => handleUpdateStatus(claim.id, 'rejected')}
                      className="px-4 py-2 bg-slate-100 hover:bg-red-50 text-red-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors disabled:opacity-50"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject Claim</span>
                    </button>
                    <button
                      type="button"
                      disabled={actionLoading === claim.id}
                      onClick={() => handleUpdateStatus(claim.id, 'approved')}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-colors shadow-xs disabled:opacity-50"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve &amp; Mark Returned</span>
                    </button>
                  </>
                ) : (
                  <span className="text-xs text-slate-400 italic">
                    Decision recorded &bull; Status: {claim.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
