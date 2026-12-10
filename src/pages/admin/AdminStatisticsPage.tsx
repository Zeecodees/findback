// src/pages/admin/AdminStatisticsPage.tsx
import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useCampus } from '../../context/CampusContext';
import { CampusStats } from '../../types';
import {
  BarChart3,
  TrendingUp,
  Package,
  CheckCircle2,
  Users,
  ShieldCheck,
  Building,
  Sparkles,
  PieChart
} from 'lucide-react';

export const AdminStatisticsPage: React.FC = () => {
  const { campuses, selectedCampusId, setSelectedCampusId } = useCampus();
  const [stats, setStats] = useState<CampusStats | null>(null);
  const [selectedCampus, setSelectedCampus] = useState(selectedCampusId || 'all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSelectedCampus(selectedCampusId || 'all');
  }, [selectedCampusId]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const data = await api.getCampusStats(selectedCampus);
      setStats(data);
    } catch (err) {
      console.error('Error fetching statistics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [selectedCampus]);

  const total = stats?.totalReported ?? 0;
  const lost = stats?.lostItems ?? 0;
  const found = stats?.foundItems ?? 0;
  const returned = stats?.returnedItems ?? 0;
  const returnRate = stats?.reunitedRate ?? (total > 0 ? Math.round((returned / total) * 100) : 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
            <BarChart3 className="w-7 h-7 text-blue-600" />
            <span>Campus Analytics &amp; Statistics</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Reunion success metrics, loss prevention analytics, and campus-by-campus breakdown.
          </p>
        </div>

        <div>
          <select
            value={selectedCampus}
            onChange={(e) => {
              const val = e.target.value;
              setSelectedCampus(val);
              setSelectedCampusId(val);
            }}
            className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 focus:outline-none cursor-pointer"
          >
            <option value="all">All Campuses Aggregate</option>
            {campuses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Overall Reunion Rate</span>
            <Sparkles className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-black text-blue-600">
            {returnRate}%
          </div>
          <p className="text-[11px] text-slate-400">
            {returned} of {total} listings successfully returned to owner
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Logged Items</span>
            <Package className="w-4 h-4 text-slate-600" />
          </div>
          <div className="text-3xl font-black text-slate-900">
            {total}
          </div>
          <p className="text-[11px] text-slate-400">
            Combined lost &amp; found reports in database
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Found Ratio</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-3xl font-black text-emerald-600">
            {found}
          </div>
          <p className="text-[11px] text-slate-400">
            Turned in by honest campus finders
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Pending Claims</span>
            <ShieldCheck className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-black text-amber-600">
            {stats?.pendingClaims || 1}
          </div>
          <p className="text-[11px] text-slate-400">
            Ownership verifications in queue
          </p>
        </div>
      </div>

      {/* Progress Bars & Visual Distribution Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div>
            <h3 className="font-bold text-base text-slate-900">Listing Status Breakdown</h3>
            <p className="text-xs text-slate-500">Visual distribution of inventory</p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                <span className="text-emerald-700">Found Items ({found})</span>
                <span className="text-slate-500">{total > 0 ? Math.round((found / total) * 100) : 0}%</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${total > 0 ? (found / total) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                <span className="text-red-700">Lost Items ({lost})</span>
                <span className="text-slate-500">{total > 0 ? Math.round((lost / total) * 100) : 0}%</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-500 rounded-full"
                  style={{ width: `${total > 0 ? (lost / total) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                <span className="text-sky-700">Reunited / Returned ({returned})</span>
                <span className="text-slate-500">{total > 0 ? Math.round((returned / total) * 100) : 0}%</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-500 rounded-full"
                  style={{ width: `${total > 0 ? (returned / total) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Campus Level Breakdown */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-base text-slate-900">Campus Participation</h3>
            <p className="text-xs text-slate-500">Activity across college campuses</p>
          </div>

          <div className="space-y-3">
            {campuses.map((c) => (
              <div
                key={c.id}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 font-mono font-bold flex items-center justify-center text-xs">
                    {c.shortCode}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-900">{c.name}</h4>
                    <span className="text-[10px] text-slate-400">{c.address}</span>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">
                  Online
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
