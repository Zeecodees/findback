// src/pages/admin/AdminDashboardPage.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { CampusStats, Item, Claim } from '../../types';
import { useCampus } from '../../context/CampusContext';
import {
  Users,
  Package,
  ShieldCheck,
  Building,
  Tag,
  Flag,
  BarChart3,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  ExternalLink
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const { campuses, selectedCampusId, setSelectedCampusId } = useCampus();
  const [stats, setStats] = useState<CampusStats | null>(null);
  const [recentItems, setRecentItems] = useState<Item[]>([]);
  const [recentClaims, setRecentClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const data = await api.admin.getDashboard(selectedCampusId);
      setStats(data.stats);
      setRecentItems(data.recentItems || []);
      setRecentClaims(data.recentClaims || []);
    } catch (err) {
      console.error('Error fetching admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [selectedCampusId]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-700 text-xs font-bold uppercase mb-1">
            <span>System Administrator Console</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Admin Overview &amp; Control
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time management for college campuses, users, items, and verification claims.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Campus Selector in Admin Dashboard */}
          <div className="flex items-center space-x-1.5 bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 shadow-2xs">
            <Building className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <select
              id="admin-dashboard-campus-filter"
              value={selectedCampusId}
              onChange={(e) => setSelectedCampusId(e.target.value)}
              className="bg-transparent focus:outline-none cursor-pointer font-semibold text-slate-800"
            >
              <option value="all">All Campuses</option>
              {campuses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.shortCode} - {c.name}
                </option>
              ))}
            </select>
          </div>

          <Link
            to="/admin/statistics"
            className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold shadow-2xs flex items-center space-x-1.5"
          >
            <BarChart3 className="w-3.5 h-3.5 text-blue-600" />
            <span>Full Analytics</span>
          </Link>
          <Link
            to="/report/found"
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center space-x-1.5"
          >
            <span>Log Campus Item</span>
          </Link>
        </div>
      </div>

      {/* KPI Stats Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <Link
          to="/admin/users"
          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs hover:border-blue-400 transition-colors space-y-1 block"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold">Total Users</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {stats?.totalUsers ?? 0}
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Students &amp; Staff</span>
        </Link>

        <Link
          to="/admin/items"
          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs hover:border-red-400 transition-colors space-y-1 block"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold">Lost Reports</span>
            <Package className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {stats?.lostItems ?? 0}
          </div>
          <span className="text-[10px] text-red-500 font-medium">Active listings</span>
        </Link>

        <Link
          to="/admin/items"
          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs hover:border-emerald-400 transition-colors space-y-1 block"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold">Found Items</span>
            <Package className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {stats?.foundItems ?? 0}
          </div>
          <span className="text-[10px] text-emerald-600 font-medium">Available to claim</span>
        </Link>

        <Link
          to="/admin/items"
          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs hover:border-sky-400 transition-colors space-y-1 block"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold">Reunited Items</span>
            <CheckCircle2 className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {stats?.returnedItems ?? 0}
          </div>
          <span className="text-[10px] text-sky-600 font-medium">Successfully returned</span>
        </Link>

        <Link
          to="/admin/claims"
          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs hover:border-amber-400 transition-colors space-y-1 block"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold">Pending Claims</span>
            <ShieldCheck className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {stats?.pendingClaims ?? 0}
          </div>
          <span className="text-[10px] text-amber-600 font-medium">Awaiting verification</span>
        </Link>

        <Link
          to="/admin/flags"
          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs hover:border-rose-400 transition-colors space-y-1 block"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold">Flagged Listings</span>
            <Flag className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {stats?.flaggedReports ?? 0}
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Community reports</span>
        </Link>
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/admin/campuses"
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex items-center space-x-4"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold shrink-0">
            <Building className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm text-slate-900">Campuses</h3>
            <p className="text-xs text-slate-500 truncate">Manage college campuses</p>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </Link>

        <Link
          to="/admin/categories"
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex items-center space-x-4"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold shrink-0">
            <Tag className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm text-slate-900">Categories</h3>
            <p className="text-xs text-slate-500 truncate">9 taxonomy classifications</p>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </Link>

        <Link
          to="/admin/claims"
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex items-center space-x-4"
        >
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm text-slate-900">Claim Approvals</h3>
            <p className="text-xs text-slate-500 truncate">Review ownership proof</p>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </Link>

        <Link
          to="/admin/statistics"
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex items-center space-x-4"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold shrink-0">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm text-slate-900">Statistics &amp; Reports</h3>
            <p className="text-xs text-slate-500 truncate">Performance &amp; reunion rates</p>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </Link>
      </div>

      {/* Two Column Section: Recent Items & Recent Claims */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Items Column */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-bold text-base text-slate-900">Recent Campus Listings</h3>
              <p className="text-xs text-slate-500">Latest lost and found reports</p>
            </div>
            <Link
              to="/admin/items"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              View All &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {recentItems.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No item reports found.</p>
            ) : (
              recentItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        item.type === 'lost' ? 'bg-red-500' : 'bg-emerald-500'
                      }`}
                    ></span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {item.itemName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {item.campusName || item.campusId} &bull; {item.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        item.status === 'returned'
                          ? 'bg-sky-100 text-sky-800'
                          : item.type === 'lost'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {item.status}
                    </span>
                    <Link
                      to={`/item/${item.id}`}
                      className="p-1 text-slate-400 hover:text-blue-600"
                      title="View Details"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Claims Column */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-bold text-base text-slate-900">Recent Claims Activity</h3>
              <p className="text-xs text-slate-500">Ownership verification requests</p>
            </div>
            <Link
              to="/admin/claims"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              View All &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {recentClaims.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No recent claims submitted.</p>
            ) : (
              recentClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-900">
                      {claim.itemName}
                    </p>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        claim.status === 'approved' || claim.status === 'accepted'
                          ? 'bg-emerald-100 text-emerald-800'
                          : claim.status === 'rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {claim.status}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 line-clamp-1 italic">
                    Claimant: {claim.claimantName} ({claim.claimantEmail}) &mdash; "{claim.proofDescription || (claim as any).proof}"
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
