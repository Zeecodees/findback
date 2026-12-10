// src/pages/ItemDetailPage.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Item } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCampus } from '../context/CampusContext';
import { ClaimContactModal } from '../components/ClaimContactModal';
import { FlagModal } from '../components/FlagModal';
import { getImageUrl, getPlaceholderImage } from '../utils/imageUrl';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Building,
  Tag,
  ShieldCheck,
  Flag,
  Trash2,
  Edit,
  CheckCircle,
  AlertCircle,
  Clock,
  User as UserIcon,
  HelpCircle,
  MessageSquare,
  RotateCcw
} from 'lucide-react';

export const ItemDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { campuses } = useCampus();

  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [claimContactOpen, setClaimContactOpen] = useState<boolean>(false);
  const [flagOpen, setFlagOpen] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);

  const fetchItem = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getItemById(id);
      if (data) {
        setItem(data);
      } else {
        setError('The requested item could not be found.');
      }
    } catch (err: any) {
      setError(err.message || 'Error fetching item details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItem();
  }, [id]);

  const handleDelete = async () => {
    if (!item) return;
    if (!window.confirm('Are you sure you want to permanently delete this listing?')) return;

    setDeleting(true);
    try {
      const res = await api.deleteItem(item.id);
      if (res.success) {
        navigate(item.type === 'lost' ? '/lost' : '/found');
      } else {
        alert(res.message || 'Failed to delete item.');
      }
    } catch (err: any) {
      alert(err.message || 'Error deleting item.');
    } finally {
      setDeleting(false);
    }
  };

  const handleMarkReturned = async () => {
    if (!item) return;
    if (!window.confirm('Are you sure you want to mark this item as returned/reunited? This will close active claims and update the listing.')) return;
    try {
      const res = await api.updateItem({ id: item.id, status: 'returned' });
      if (res.success) {
        setItem({ ...item, status: 'returned' });
      }
    } catch (err: any) {
      alert(err.message || 'Error updating status.');
    }
  };

  const handleReactivateItem = async () => {
    if (!item) return;
    if (!window.confirm('Reopen this listing as active again?')) return;
    try {
      const targetStatus = item.type === 'lost' ? 'lost' : 'found';
      const res = await api.updateItem({ id: item.id, status: targetStatus });
      if (res.success) {
        setItem({ ...item, status: targetStatus });
      }
    } catch (err: any) {
      alert(err.message || 'Error reopening listing.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-xs text-slate-500 font-medium">Loading item report details...</p>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Item Not Found</h2>
        <p className="text-xs text-slate-500">{error || 'This listing may have been removed or resolved.'}</p>
        <Link
          to="/"
          className="inline-flex items-center space-x-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Browse</span>
        </Link>
      </div>
    );
  }

  const currentUserId = user ? String(user.id || (user as any)._id || '') : '';
  const itemOwnerId = String(item.userId || (item as any).reporterId || '');
  const isOwner = Boolean(currentUserId && itemOwnerId && currentUserId === itemOwnerId);
  const canManage = isOwner || isAdmin;
  const isLost = item.type === 'lost';
  const isReturned = item.status === 'returned';
  const isAging = !isReturned && item.status !== 'closed' && item.status !== 'archived' && (Date.now() - new Date(item.date).getTime() > 30 * 24 * 60 * 60 * 1000);
  const campusDisplayName = item.campusName || campuses.find(c => c.id === item.campusId)?.name || (item.campusId || 'Campus Unspecified');

  const placeholderImage = getPlaceholderImage(isLost ? 'lost' : 'found');
  const displayImage = getImageUrl(item.image, isLost ? 'lost' : 'found');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Back Button */}
      <div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to listings</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0">
        {/* Photo Gallery Column (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 relative min-h-[320px] lg:min-h-[460px] flex items-center justify-center p-4">
          <img
            src={displayImage}
            alt={item.itemName}
            className="w-full h-full max-h-[420px] object-contain rounded-2xl"
            onError={(e) => {
              (e.target as HTMLImageElement).src = placeholderImage;
            }}
          />

          {/* Badges on Photo */}
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {isLost ? (
              <span className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-red-600 text-white shadow-md">
                LOST
              </span>
            ) : (
              <span className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-emerald-600 text-white shadow-md">
                FOUND
              </span>
            )}

            {isReturned && (
              <span className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-sky-600 text-white shadow-md flex items-center space-x-1">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>RETURNED</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setFlagOpen(true)}
            className="absolute top-4 right-4 p-2 rounded-xl bg-black/50 hover:bg-black/70 text-white backdrop-blur-sm transition-colors text-xs flex items-center space-x-1"
            title="Flag Listing"
          >
            <Flag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Flag</span>
          </button>
        </div>

        {/* Details Column (7 cols) */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 capitalize mb-1">
                {item.categoryName || item.categoryId}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                {item.itemName}
              </h1>
            </div>

            {/* Location & Metadata Pill Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold uppercase text-slate-400">Campus</span>
                <p className="font-semibold text-slate-800 flex items-center space-x-1.5 truncate">
                  <Building className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span className="truncate">{campusDisplayName}</span>
                </p>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] font-bold uppercase text-slate-400">Location on Campus</span>
                <p className="font-semibold text-slate-800 flex items-center space-x-1.5 truncate">
                  <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  <span className="truncate">{item.location}</span>
                </p>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] font-bold uppercase text-slate-400">
                  {isLost ? 'Date Lost' : 'Date Found'}
                </span>
                <p className="font-semibold text-slate-800 flex items-center space-x-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>
                    {new Date(item.date).toLocaleDateString(undefined, {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                </p>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] font-bold uppercase text-slate-400">Current Status</span>
                <p className="font-semibold capitalize flex items-center space-x-1.5 text-slate-800">
                  <span className={`w-2 h-2 rounded-full ${isReturned ? 'bg-sky-500' : isLost ? 'bg-red-500' : 'bg-emerald-500'}`}></span>
                  <span>{item.status}</span>
                  {isAging && (
                    <span className="ml-1 text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                      Unresolved (&gt;30d)
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Item Description
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {item.description || 'No detailed description provided.'}
              </p>
            </div>

            {/* Additional Details */}
            {item.additionalDetails && (
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Additional Identifying Notes
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
                  {item.additionalDetails}
                </p>
              </div>
            )}

            {/* Reporter Info Card */}
            <div className="pt-3 border-t border-slate-100 flex items-center space-x-3 text-xs text-slate-600">
              <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700">
                {item.userName ? item.userName.charAt(0).toUpperCase() : 'U'}
              </div>
              <div>
                <p className="font-semibold text-slate-900">Reported by {item.userName || 'Student User'}</p>
                <p className="text-[11px] text-slate-500">{campusDisplayName}</p>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            {!isOwner && !isReturned && (
              <button
                type="button"
                id="item-detail-claim-contact-btn"
                onClick={() => setClaimContactOpen(true)}
                className="w-full py-3.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm flex items-center justify-center space-x-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>CLAIM ITEM / CONTACT REPORTER</span>
              </button>
            )}

            {/* Owner / Admin Management Controls */}
            {canManage && (
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-slate-700">
                    {isAdmin ? 'Admin Controls' : 'Your Listing Controls'}
                  </span>
                  {isAdmin && (
                    <span className="px-2 py-0.5 text-[10px] bg-slate-900 text-white rounded font-medium">
                      Admin Access
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {!isReturned ? (
                    <button
                      type="button"
                      onClick={handleMarkReturned}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-sky-800 bg-sky-100 hover:bg-sky-200 transition-colors flex items-center space-x-1.5"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Mark as Returned</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleReactivateItem}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200 transition-colors flex items-center space-x-1.5"
                      title="Reopen listing if marked returned by mistake"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reopen Listing</span>
                    </button>
                  )}

                  <Link
                    to={`/edit-item/${item.id}`}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 transition-colors flex items-center space-x-1.5"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit Listing</span>
                  </Link>

                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors flex items-center space-x-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{deleting ? 'Deleting...' : 'Delete'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Claim / Contact Modal */}
      {claimContactOpen && (
        <ClaimContactModal
          item={item}
          isOpen={claimContactOpen}
          onClose={() => setClaimContactOpen(false)}
          onSuccess={() => {
            fetchItem();
          }}
        />
      )}

      {/* Flag Modal */}
      {flagOpen && (
        <FlagModal
          item={item}
          isOpen={flagOpen}
          onClose={() => setFlagOpen(false)}
        />
      )}
    </div>
  );
};
