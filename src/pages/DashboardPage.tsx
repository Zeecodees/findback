// src/pages/DashboardPage.tsx
import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCampus } from '../context/CampusContext';
import { Item, Claim, Notification } from '../types';
import { api } from '../services/api';
import { ItemCard } from '../components/ItemCard';
import {
  Compass,
  FileText,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  ShieldCheck,
  Bell,
  PlusCircle,
  Clock,
  Check,
  X,
  ExternalLink,
  Edit,
  Trash2,
  MapPin,
  Building,
  Calendar,
  Phone,
  RotateCcw,
  MessageSquare
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { selectedCampus } = useCampus();
  const [searchParams] = useSearchParams();
  const urlTab = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState<'lost' | 'found' | 'received-claims' | 'my-claims' | 'matches'>('lost');
  const [myItems, setMyItems] = useState<Item[]>([]);
  const [receivedClaims, setReceivedClaims] = useState<Claim[]>([]);
  const [mySubmittedClaims, setMySubmittedClaims] = useState<Claim[]>([]);
  const [possibleMatches, setPossibleMatches] = useState<Array<{ lostItem: Item; matchedFoundItem: Item }>>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (urlTab && ['lost', 'found', 'received-claims', 'my-claims', 'matches'].includes(urlTab)) {
      setActiveTab(urlTab as any);
    }
  }, [urlTab]);

  const fetchDashboardData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [itemsRes, claimsRes, matchesRes] = await Promise.all([
        api.getItems({ userId: user.id }),
        api.getClaims(),
        api.getMatches()
      ]);

      const userItems = itemsRes.items;
      setMyItems(userItems);

      // Separate claims
      const userItemIds = new Set(userItems.map((i) => i.id));
      const received = claimsRes.filter((c) => userItemIds.has(c.itemId) || c.itemOwnerUserId === user.id);
      const submitted = claimsRes.filter((c) => c.claimantUserId === user.id || (c as any).claimantId === user.id);
      setReceivedClaims(received);
      setMySubmittedClaims(submitted);

      // Matches from backend matches API or multi-factor client calculation
      if (matchesRes && matchesRes.length > 0) {
        setPossibleMatches(matchesRes.map((m: any) => ({
          lostItem: (m.lostItem || {}) as Item,
          matchedFoundItem: (m.matchedFoundItem || m.foundItem || {}) as Item
        })));
      } else {
        // Fallback multi-factor client match
        const userLost = userItems.filter((i) => i.type === 'lost' && i.status !== 'returned' && i.status !== 'closed');
        const fallbackMatches: Array<{ lostItem: Item; matchedFoundItem: Item }> = [];
        const allFoundRes = await api.getItems({ type: 'found', status: 'found' });
        const candidateFound = allFoundRes.items.filter((i) => i.userId !== user.id);

        userLost.forEach((lost) => {
          candidateFound.forEach((found) => {
            if (lost.id === found.id || lost.userId === found.userId) return;
            const sameCampus = lost.campusId === found.campusId;
            const sameCat = lost.categoryId === found.categoryId;
            const lostWords = lost.itemName.toLowerCase().split(/\s+/).filter(w => w.length >= 3);
            const foundName = found.itemName.toLowerCase();
            const wordMatch = lostWords.some(w => foundName.includes(w));
            const descWords = (lost.description || '').toLowerCase().split(/\s+/).filter(w => w.length >= 4);
            const foundDesc = (found.description || '').toLowerCase();
            const descMatch = descWords.some(w => foundDesc.includes(w));
            if ((sameCampus && sameCat) || (wordMatch && (sameCampus || sameCat)) || descMatch) {
              fallbackMatches.push({ lostItem: lost, matchedFoundItem: found });
            }
          });
        });
        setPossibleMatches(fallbackMatches);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const handleClaimDecision = async (claimId: string, status: 'approved' | 'rejected') => {
    setActionLoading(claimId);
    try {
      await api.updateClaimStatus(claimId, status);
      await fetchDashboardData();
    } catch (err: any) {
      alert(err.message || 'Error updating claim.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleMarkReturned = async (itemId: string) => {
    if (!window.confirm('Are you sure you want to mark this item as returned/reunited? This will close active claims and update the listing.')) return;
    try {
      await api.updateItem({ id: itemId, status: 'returned' });
      await fetchDashboardData();
    } catch (err: any) {
      alert(err.message || 'Error updating status.');
    }
  };

  const handleReactivateItem = async (itemId: string, itemType: 'lost' | 'found') => {
    if (!window.confirm('Reopen this listing as active again?')) return;
    try {
      await api.updateItem({ id: itemId, status: itemType });
      await fetchDashboardData();
    } catch (err: any) {
      alert(err.message || 'Error reopening listing.');
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await api.deleteItem(itemId);
      await fetchDashboardData();
    } catch (err: any) {
      alert(err.message || 'Error deleting item.');
    }
  };

  if (!user) return null;

  const myLostItems = myItems.filter((i) => i.type === 'lost');
  const myFoundItems = myItems.filter((i) => i.type === 'found');
  const myReturnedItems = myItems.filter((i) => i.status === 'returned');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-500/20 text-blue-400 border border-blue-400/30">
              Student Portal
            </span>
            <span className="text-xs text-slate-400 font-medium">
              {user.email}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {user.name}
          </h1>

          <p className="text-xs text-slate-300 flex items-center space-x-2">
            <Building className="w-3.5 h-3.5 text-blue-400" />
            <span>Campus: <strong>{user.campusName || 'Campus Community'}</strong></span>
          </p>
        </div>

        {/* Quick Report CTAs */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/report/lost"
            className="px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-red-600 hover:bg-red-700 transition-colors shadow-xs flex items-center space-x-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Report Lost</span>
          </Link>
          <Link
            to="/report/found"
            className="px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-xs flex items-center space-x-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Report Found</span>
          </Link>
        </div>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div
          onClick={() => setActiveTab('lost')}
          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs cursor-pointer hover:border-red-400 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>My Lost Items</span>
            <HelpCircle className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">
            {myLostItems.length}
          </div>
        </div>

        <div
          onClick={() => setActiveTab('found')}
          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs cursor-pointer hover:border-emerald-400 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>My Found Items</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">
            {myFoundItems.length}
          </div>
        </div>

        <div
          onClick={() => setActiveTab('matches')}
          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs cursor-pointer hover:border-blue-400 transition-colors relative"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Possible Matches</span>
            <Sparkles className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">
            {possibleMatches.length}
          </div>
          {possibleMatches.length > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 bg-blue-600 rounded-full animate-ping"></span>
          )}
        </div>

        <div
          onClick={() => setActiveTab('received-claims')}
          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs cursor-pointer hover:border-amber-400 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Received Claims</span>
            <ShieldCheck className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">
            {receivedClaims.length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Reunited / Closed</span>
            <CheckCircle2 className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">
            {myReturnedItems.length}
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-2 overflow-x-auto">
        <div className="flex items-center space-x-2 min-w-max">
          <button
            type="button"
            onClick={() => setActiveTab('lost')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center space-x-1.5 ${
              activeTab === 'lost'
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span>My Lost Reports ({myLostItems.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('found')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center space-x-1.5 ${
              activeTab === 'found'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span>My Found Reports ({myFoundItems.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('matches')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center space-x-1.5 ${
              activeTab === 'matches'
                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Possible Matches ({possibleMatches.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('received-claims')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center space-x-1.5 ${
              activeTab === 'received-claims'
                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span>Received Claims ({receivedClaims.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('my-claims')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center space-x-1.5 ${
              activeTab === 'my-claims'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span>My Submitted Claims ({mySubmittedClaims.length})</span>
          </button>
        </div>
      </div>

      {/* Tab Content Display */}
      <div className="space-y-6">
        {/* 1. MY LOST ITEMS */}
        {activeTab === 'lost' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Items You Have Reported as Lost
              </h2>
              <Link
                to="/report/lost"
                className="text-xs font-semibold text-red-600 hover:underline flex items-center space-x-1"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Report Another Lost Item</span>
              </Link>
            </div>

            {myLostItems.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
                <HelpCircle className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-600">You haven't reported any lost items yet.</p>
                <Link
                  to="/report/lost"
                  className="inline-block px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-semibold"
                >
                  Report a Lost Item
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myLostItems.map((item) => (
                  <div key={item.id} className="relative">
                    <ItemCard item={item} onStatusChange={fetchDashboardData} />
                    <div className="mt-2 flex items-center justify-between px-1">
                      {item.status !== 'returned' && item.status !== 'closed' ? (
                        <button
                          type="button"
                          onClick={() => handleMarkReturned(item.id)}
                          className="text-[11px] font-semibold text-sky-700 hover:underline flex items-center space-x-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark as Found / Reunited</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleReactivateItem(item.id, 'lost')}
                          className="text-[11px] font-semibold text-amber-700 hover:underline flex items-center space-x-1"
                          title="Reopen listing if marked returned by mistake"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reopen / Mistaken Closure</span>
                        </button>
                      )}
                      <div className="flex items-center space-x-2 ml-auto">
                        <Link
                          to={`/edit-item/${item.id}`}
                          className="p-1 text-slate-400 hover:text-slate-700"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-1 text-slate-400 hover:text-red-600"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 2. MY FOUND ITEMS */}
        {activeTab === 'found' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Items You Have Reported as Found
              </h2>
              <Link
                to="/report/found"
                className="text-xs font-semibold text-emerald-600 hover:underline flex items-center space-x-1"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Report Another Found Item</span>
              </Link>
            </div>

            {myFoundItems.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-600">You haven't reported any found items yet.</p>
                <Link
                  to="/report/found"
                  className="inline-block px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold"
                >
                  Report a Found Item
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myFoundItems.map((item) => (
                  <div key={item.id} className="relative">
                    <ItemCard item={item} onStatusChange={fetchDashboardData} />
                    <div className="mt-2 flex items-center justify-between px-1">
                      {item.status !== 'returned' && item.status !== 'closed' ? (
                        <button
                          type="button"
                          onClick={() => handleMarkReturned(item.id)}
                          className="text-[11px] font-semibold text-sky-700 hover:underline flex items-center space-x-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark as Returned to Owner</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleReactivateItem(item.id, 'found')}
                          className="text-[11px] font-semibold text-amber-700 hover:underline flex items-center space-x-1"
                          title="Reopen listing if marked returned by mistake"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reopen / Mistaken Closure</span>
                        </button>
                      )}
                      <div className="flex items-center space-x-2 ml-auto">
                        <Link
                          to={`/edit-item/${item.id}`}
                          className="p-1 text-slate-400 hover:text-slate-700"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-1 text-slate-400 hover:text-red-600"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. POSSIBLE MATCHES */}
        {activeTab === 'matches' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-blue-600" />
                <span>Automatic Match Suggestions</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Our system detected potential matches between your lost reports and items found on campus.
              </p>
            </div>

            {possibleMatches.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
                <Sparkles className="w-8 h-8 text-slate-300 mx-auto" />
                <h3 className="text-xs font-bold text-slate-800">No active matches found</h3>
                <p className="text-xs text-slate-500">
                  When someone turns in an item matching your lost description or category, it will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {possibleMatches.map(({ lostItem, matchedFoundItem }, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl border-2 border-blue-200 p-5 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6"
                  >
                    {/* Left: Your Lost Item */}
                    <div className="flex-1 space-y-1">
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-red-100 text-red-700 rounded">
                        Your Lost Report
                      </span>
                      <h4 className="font-bold text-sm text-slate-900">{lostItem.itemName}</h4>
                      <p className="text-xs text-slate-500">
                        {lostItem.campusName} &bull; {lostItem.location}
                      </p>
                    </div>

                    {/* Middle: Match indicator */}
                    <div className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold flex items-center space-x-1 shrink-0">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Potential Match</span>
                    </div>

                    {/* Right: Found Item */}
                    <div className="flex-1 space-y-1 text-right md:text-left">
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-emerald-100 text-emerald-700 rounded">
                        Found on Campus
                      </span>
                      <h4 className="font-bold text-sm text-slate-900">{matchedFoundItem.itemName}</h4>
                      <p className="text-xs text-slate-500">
                        Found by {matchedFoundItem.userName} &bull; {matchedFoundItem.location}
                      </p>
                    </div>

                    {/* CTA */}
                    <div className="shrink-0 flex items-center space-x-2">
                      <Link
                        to={`/item/${matchedFoundItem.id}`}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5"
                      >
                        <span>View &amp; Claim</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. RECEIVED CLAIMS */}
        {activeTab === 'received-claims' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Claims Received For Items You Found
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Students claiming ownership for items you turned in. Review their proof before approving.
              </p>
            </div>

            {receivedClaims.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
                <ShieldCheck className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-600">No claims received on your found listings yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {receivedClaims.map((claim) => (
                  <div
                    key={claim.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">
                          Claim for: <span className="text-blue-600">{claim.itemName}</span>
                        </h4>
                        <p className="text-xs text-slate-500">
                          Claimant: <strong>{claim.claimantName}</strong> ({claim.claimantEmail}) &bull; Date: {new Date(claim.createdAt).toLocaleDateString()}
                        </p>
                        {claim.claimantPhone && (
                          <p className="text-xs text-emerald-700 font-medium mt-1 flex items-center space-x-1">
                            <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>Claimant Contact: <strong>{claim.claimantPhone}</strong> (Private)</span>
                          </p>
                        )}
                      </div>

                      <div className="flex items-center space-x-2">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                            claim.status === 'approved' || claim.status === 'accepted'
                              ? 'bg-emerald-100 text-emerald-800'
                              : claim.status === 'rejected'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          Status: {claim.status === 'accepted' ? 'approved' : claim.status}
                        </span>
                      </div>
                    </div>

                    {/* Proof description */}
                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1">
                      <span className="font-bold text-slate-700">Provided Ownership Proof / Details:</span>
                      <p className="text-slate-800 leading-relaxed italic">
                        "{claim.proofDescription || claim.proof || 'No proof details provided'}"
                      </p>
                    </div>

                    {/* Claimant Message */}
                    {claim.message && (
                      <div className="bg-blue-50/60 p-3.5 rounded-xl border border-blue-100 text-xs space-y-1">
                        <span className="font-bold text-blue-900 flex items-center space-x-1.5">
                          <MessageSquare className="w-3.5 h-3.5 text-blue-700" />
                          <span>Claimant's Message:</span>
                        </span>
                        <p className="text-slate-800 leading-relaxed italic">
                          "{claim.message}"
                        </p>
                      </div>
                    )}

                    {/* How reporter can reach claimant */}
                    {claim.contactInfo && (
                      <p className="text-xs text-slate-600 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                        <span className="font-semibold text-slate-700">How Claimant Can Be Reached:</span> {claim.contactInfo}
                      </p>
                    )}

                    {/* Action buttons if pending */}
                    {claim.status === 'pending' && (
                      <div className="flex items-center justify-end space-x-2 pt-2">
                        <button
                          type="button"
                          disabled={actionLoading === claim.id}
                          onClick={() => handleClaimDecision(claim.id, 'rejected')}
                          className="px-4 py-2 bg-slate-100 hover:bg-red-50 text-red-600 border border-slate-200 rounded-xl text-xs font-semibold flex items-center space-x-1"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject Claim</span>
                        </button>

                        <button
                          type="button"
                          disabled={actionLoading === claim.id}
                          onClick={() => handleClaimDecision(claim.id, 'approved')}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve &amp; Return</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 5. MY SUBMITTED CLAIMS */}
        {activeTab === 'my-claims' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Claims You Submitted For Found Items
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Track status of items you claimed as yours.
              </p>
            </div>

            {mySubmittedClaims.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
                <ShieldCheck className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-600">You have not submitted any claims yet.</p>
                <Link
                  to="/found"
                  className="inline-block px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold"
                >
                  Browse Found Items
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {mySubmittedClaims.map((claim) => (
                  <div
                    key={claim.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <h4 className="font-bold text-sm text-slate-900">
                        Item: {claim.itemName}
                      </h4>
                      <p className="text-xs text-slate-500">
                        Submitted: {new Date(claim.createdAt).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-slate-700 italic bg-slate-50 p-2 rounded-lg mt-1">
                        Proof submitted: "{claim.proof || claim.proofDescription}"
                      </p>
                      {claim.message && (
                        <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded-lg">
                          <span className="font-semibold text-slate-700">Message:</span> "{claim.message}"
                        </p>
                      )}
                      {claim.finderPhone && (
                        <p className="text-xs text-blue-700 font-medium mt-1 flex items-center space-x-1">
                          <Phone className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span>Finder Contact: <strong>{claim.finderPhone}</strong> (Private)</span>
                        </p>
                      )}
                    </div>

                    <div className="flex items-center space-x-3 shrink-0">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                          claim.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : claim.status === 'rejected'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {claim.status}
                      </span>
                      <Link
                        to={`/item/${claim.itemId}`}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
                      >
                        View Item
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
