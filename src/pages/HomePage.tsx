// src/pages/HomePage.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Item } from '../types';
import { api } from '../services/api';
import { useCampus } from '../context/CampusContext';
import { ItemCard } from '../components/ItemCard';
import { StatisticsSection } from '../components/StatisticsSection';
import { CampusSelector } from '../components/CampusSelector';
import {
  Search,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  HelpCircle,
  CheckCircle2,
  Users,
  Compass,
  Building,
  RefreshCw,
  Bell
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { selectedCampusId, selectedCampus } = useCampus();
  const [recentItems, setRecentItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    const fetchRecent = async () => {
      setLoading(true);
      try {
        // Fetch approx 6-9 recent listings
        const res = await api.getItems({
          campusId: selectedCampusId !== 'all' ? selectedCampusId : undefined,
          sort: 'newest'
        });
        if (isMounted) {
          setRecentItems(res.items.slice(0, 6));
        }
      } catch (err) {
        console.error('Failed to load recent items:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchRecent();
    return () => {
      isMounted = false;
    };
  }, [selectedCampusId]);

  return (
    <div className="space-y-12 pb-16">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 text-white py-16 sm:py-24 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl space-y-6">
            {/* Campus Tag */}
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700 text-blue-400 text-xs font-semibold">
              <Building className="w-3.5 h-3.5" />
              <span>{selectedCampus?.name || 'All Campuses'}</span>
            </div>

            <div className="space-y-2">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                FINDBACK
              </h1>
              <p className="text-xl sm:text-2xl font-bold text-blue-400">
                Find it. Return it. Reunite.
              </p>
            </div>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl font-normal leading-relaxed">
              "Your campus community's Lost &amp; Found platform." Report lost valuables, discover found belongings, match reports, and safely verify claims across college campuses.
            </p>

            {/* Main Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-4">
              <Link
                to="/report/lost"
                id="hero-btn-report-lost"
                className="px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-red-600 hover:bg-red-700 transition-colors shadow-sm flex items-center space-x-2"
              >
                <PlusCircle className="w-4 h-4" />
                <span>REPORT LOST ITEM</span>
              </Link>

              <Link
                to="/report/found"
                id="hero-btn-report-found"
                className="px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm flex items-center space-x-2"
              >
                <PlusCircle className="w-4 h-4" />
                <span>REPORT FOUND ITEM</span>
              </Link>

              <Link
                to="/lost"
                id="hero-btn-browse"
                className="px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-900 bg-white hover:bg-slate-100 transition-colors shadow-sm flex items-center space-x-2"
              >
                <Search className="w-4 h-4 text-slate-700" />
                <span>BROWSE ITEMS</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Campus Selector & Statistics Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Select Your Campus
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Switch campuses to view tailored statistics and recent lost/found listings.
              </p>
            </div>

            <div className="w-full md:w-80">
              <CampusSelector label="" showAllOption={true} />
            </div>
          </div>

          {/* Campus Statistics Component */}
          <StatisticsSection campusId={selectedCampusId} />
        </div>
      </section>

      {/* 3. Recent Listings (6-9 Items) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Recent Listings on Campus
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Recently reported lost and found items from students.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <Link
              to="/lost"
              className="text-xs font-semibold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg border border-red-200 transition-colors"
            >
              View All Lost &rarr;
            </Link>
            <Link
              to="/found"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg border border-emerald-200 transition-colors"
            >
              View All Found &rarr;
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 bg-slate-100 animate-pulse rounded-2xl"></div>
            ))}
          </div>
        ) : recentItems.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8 space-y-3">
            <HelpCircle className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-sm font-semibold text-slate-800">No recent listings for this campus</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Be the first to report a lost or found item to help your fellow students.
            </p>
            <div className="flex items-center justify-center space-x-3 pt-2">
              <Link
                to="/report/lost"
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-semibold"
              >
                Report Lost Item
              </Link>
              <Link
                to="/report/found"
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold"
              >
                Report Found Item
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* 4. How It Works */}
      <section className="bg-slate-50 border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              How FindBack Works
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Three simple steps to reunite students with their lost campus belongings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 relative">
              <div className="text-2xl font-black text-blue-600 font-mono">
                01 &mdash; REPORT
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Report Lost or Found
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Lost an ID, earphones, textbook, or water bottle? Or found someone's wallet in the college library? Create a quick report with details and photos.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 relative">
              <div className="text-2xl font-black text-blue-600 font-mono">
                02 &mdash; SEARCH &amp; MATCH
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Discover Possible Matches
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Search campus listings by category, location, and keywords. When an item is reported, FindBack automatically checks for matching reports.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 relative">
              <div className="text-2xl font-black text-blue-600 font-mono">
                03 &mdash; REUNITE
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Verify &amp; Return Safely
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Submit an identifying claim with specific proof details. Once verified by the finder or campus admin, meet on campus and return the item.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Why FindBack & About Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 rounded-3xl p-8 sm:p-12 text-white border border-slate-800 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <span className="px-3 py-1 bg-blue-600/30 text-blue-400 rounded-full text-xs font-semibold border border-blue-500/30">
              Campus Lost &amp; Found
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight">
              Designed For Campus Trust &amp; Safety
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              FindBack eliminates messy WhatsApp groups and notice boards by providing a structured, secure, and searchable lost &amp; found hub for college campuses.
            </p>
            <div className="flex flex-wrap gap-4 text-xs text-slate-300 pt-2">
              <div className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Student &amp; Admin RBAC</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Claim Verification</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Match Notifications</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <Link
              to="/about"
              className="px-6 py-3 bg-white text-slate-900 hover:bg-slate-100 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
            >
              Meet Our Team
            </Link>
            <Link
              to="/register"
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
            >
              Join Your Campus
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
