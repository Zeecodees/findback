// src/components/StatisticsSection.tsx
import React, { useEffect, useState } from 'react';
import { CampusStats } from '../types';
import { api } from '../services/api';
import { useCampus } from '../context/CampusContext';
import { FileText, CheckCircle, HelpCircle, RefreshCw, TrendingUp } from 'lucide-react';

interface StatisticsSectionProps {
  campusId?: string;
  className?: string;
}

export const StatisticsSection: React.FC<StatisticsSectionProps> = ({ campusId, className = '' }) => {
  const { selectedCampus } = useCampus();
  const targetCampusId = campusId || selectedCampus?.id;
  const [stats, setStats] = useState<CampusStats>({
    totalReported: 0,
    totalItems: 0,
    foundItems: 0,
    lostItems: 0,
    returnedItems: 0,
    reunitedRate: 0,
    pendingClaims: 0
  });
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    const fetchStats = async () => {
      setLoading(true);
      try {
        const data = await api.getCampusStats(targetCampusId);
        if (isMounted) setStats(data);
      } catch (err) {
        console.error('Failed to load stats:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchStats();
    return () => {
      isMounted = false;
    };
  }, [targetCampusId]);

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Campus Impact &amp; Activity
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time statistics for <span className="font-semibold text-slate-800">{selectedCampus?.name || 'Selected Campus'}</span>
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-semibold text-sky-800 bg-sky-50 px-3 py-1.5 rounded-lg border border-sky-200">
          <TrendingUp className="w-4 h-4 text-sky-600" />
          <span>{stats.reunitedRate}% Items Successfully Reunited</span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* TOTAL REPORTED (Navy/Blue) */}
        <div
          id="stat-card-total-reported"
          className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-sm relative overflow-hidden flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              TOTAL REPORTED
            </span>
            <div className="w-8 h-8 rounded-xl bg-slate-800 text-blue-400 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold tracking-tight text-white">
              {loading ? '...' : stats.totalReported}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Active campus listings
            </p>
          </div>
        </div>

        {/* FOUND ITEMS (Soft Green) */}
        <div
          id="stat-card-found"
          className="bg-emerald-50/80 rounded-2xl p-5 border border-emerald-200 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              FOUND ITEMS
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold tracking-tight text-emerald-950">
              {loading ? '...' : stats.foundItems}
            </div>
            <p className="text-[11px] text-emerald-700 mt-1 font-medium">
              Found by helpful students
            </p>
          </div>
        </div>

        {/* LOST ITEMS (Soft Red / Coral) */}
        <div
          id="stat-card-lost"
          className="bg-rose-50/80 rounded-2xl p-5 border border-rose-200 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-800">
              LOST ITEMS
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
              <HelpCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold tracking-tight text-rose-950">
              {loading ? '...' : stats.lostItems}
            </div>
            <p className="text-[11px] text-rose-700 mt-1 font-medium">
              Awaiting discovery &amp; match
            </p>
          </div>
        </div>

        {/* REUNITED (Soft Blue / Teal) */}
        <div
          id="stat-card-reunited"
          className="bg-sky-50/80 rounded-2xl p-5 border border-sky-200 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-800">
              ITEMS REUNITED
            </span>
            <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
              <RefreshCw className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold tracking-tight text-sky-950">
              {loading ? '...' : stats.returnedItems}
            </div>
            <p className="text-[11px] text-sky-700 mt-1 font-medium">
              Returned safely to owners
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
