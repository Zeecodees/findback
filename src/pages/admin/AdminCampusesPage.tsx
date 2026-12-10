// src/pages/admin/AdminCampusesPage.tsx
import React, { useState } from 'react';
import { useCampus } from '../../context/CampusContext';
import { api } from '../../services/api';
import { Campus } from '../../types';
import {
  Building,
  Plus,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Building2,
  Trash2,
  Edit
} from 'lucide-react';

export const AdminCampusesPage: React.FC = () => {
  const { campuses, refreshCampuses } = useCampus();
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [shortCode, setShortCode] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddCampus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    setError(null);

    try {
      await api.admin.addCampus(name, shortCode, address);
      await refreshCampuses();
      setName('');
      setShortCode('');
      setAddress('');
      setShowAddModal(false);
    } catch (err: any) {
      setError(err.message || 'Failed to add campus.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
            <Building className="w-7 h-7 text-blue-600" />
            <span>Campus &amp; College Directory</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage supported college institutes and university centers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add College Campus</span>
        </button>
      </div>

      {/* Campuses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {campuses.map((campus) => (
          <div
            key={campus.id}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-mono font-bold">
                  {campus.shortCode}
                </span>
                <span className="inline-flex items-center space-x-1 text-[11px] font-bold text-emerald-600 uppercase">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span>{campus.status || 'Active'}</span>
                </span>
              </div>

              <h3 className="font-extrabold text-base text-slate-900 leading-snug">
                {campus.name}
              </h3>

              <div className="flex items-start space-x-2 text-xs text-slate-500 pt-1">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{campus.address || 'Campus Location'}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
              <span className="font-mono text-[10px] text-slate-400">Code: {campus.shortCode}</span>
              <span className="font-mono text-[10px] text-slate-400">ID: {campus.id}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Campus Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 space-y-5 border border-slate-200 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Add New College Campus</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-xs font-bold text-slate-400 hover:text-slate-600"
              >
                ✕ Close
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
                {error}
              </div>
            )}

            <form onSubmit={handleAddCampus} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  College / Institute Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. C. B. Patel Computer College"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Short Code / Acronym
                </label>
                <input
                  type="text"
                  placeholder="e.g. CPP"
                  value={shortCode}
                  onChange={(e) => setShortCode(e.target.value.toUpperCase())}
                  className="w-full text-xs p-3 rounded-xl border border-slate-300 uppercase font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Campus Address / Location
                </label>
                <textarea
                  rows={2}
                  placeholder="Campus Address / Building / Area"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors shadow-xs disabled:opacity-50"
                >
                  {loading ? 'Adding...' : 'Save Campus'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
