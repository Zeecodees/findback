// src/components/ItemCard.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Item } from '../types';
import { MapPin, Calendar, Building2, Tag, Flag, CheckCircle2, AlertCircle, MessageSquare } from 'lucide-react';
import { ClaimModal } from './ClaimModal';
import { FlagModal } from './FlagModal';
import { ContactModal } from './ContactModal';
import { useAuth } from '../context/AuthContext';
import { useCampus } from '../context/CampusContext';
import { getImageUrl, getPlaceholderImage } from '../utils/imageUrl';

interface ItemCardProps {
  item: Item;
  onStatusChange?: () => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({ item, onStatusChange }) => {
  const { user } = useAuth();
  const { campuses } = useCampus();
  const [claimOpen, setClaimOpen] = useState(false);
  const [flagOpen, setFlagOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  const campusDisplayName = item.campusName || campuses.find(c => c.id === item.campusId)?.name || (item.campusId || 'Campus Unspecified');

  const isLost = item.type === 'lost';
  const currentUserId = user ? String(user.id || (user as any)._id || '') : '';
  const itemOwnerId = String(item.userId || (item as any).reporterId || '');
  const isOwner = Boolean(currentUserId && itemOwnerId && currentUserId === itemOwnerId);
  const isReturned = item.status === 'returned';
  const isClosed = item.status === 'closed' || item.status === 'archived';
  const isAging = !isReturned && !isClosed && (Date.now() - new Date(item.date).getTime() > 30 * 24 * 60 * 60 * 1000);

  // Fallback image if not provided
  const placeholderImage = getPlaceholderImage(isLost ? 'lost' : 'found');
  const displayImage = getImageUrl(item.image, isLost ? 'lost' : 'found');

  return (
    <>
      <div
        id={`item-card-${item.id}`}
        className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden group"
      >
        {/* Photo with Badges */}
        <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
          <img
            src={displayImage}
            alt={item.itemName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              // Fallback if image path fails to load
              (e.target as HTMLImageElement).src = placeholderImage;
            }}
          />

          {/* Type Badge (Lost vs Found) */}
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
            {isLost ? (
              <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-red-600 text-white shadow-sm flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                <span>LOST</span>
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-emerald-600 text-white shadow-sm flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                <span>FOUND</span>
              </span>
            )}

            {isReturned && (
              <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-sky-600 text-white shadow-sm flex items-center space-x-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>RETURNED</span>
              </span>
            )}

            {isClosed && (
              <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-slate-600 text-white shadow-sm">
                <span>{item.status.toUpperCase()}</span>
              </span>
            )}

            {isAging && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-white shadow-sm">
                AGING (&gt;30d)
              </span>
            )}
          </div>

          {/* Flag Report Button */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setFlagOpen(true);
            }}
            title="Flag suspicious listing"
            className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/40 hover:bg-black/60 text-white backdrop-blur-sm transition-colors"
          >
            <Flag className="w-3.5 h-3.5" />
          </button>

          {/* Category Chip */}
          <div className="absolute bottom-3 left-3">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/90 text-slate-800 backdrop-blur-md shadow-xs border border-white/40 capitalize">
              {item.categoryName || item.categoryId}
            </span>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
          <div>
            <Link
              to={`/item/${item.id}`}
              className="block group-hover:text-blue-600 transition-colors"
            >
              <h3 className="font-bold text-base text-slate-900 line-clamp-1 leading-snug">
                {item.itemName}
              </h3>
            </Link>

            <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">
              {item.description}
            </p>
          </div>

          {/* Metadata Grid */}
          <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
            <div className="flex items-center space-x-2 truncate">
              <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate font-medium text-slate-700">
                {campusDisplayName}
              </span>
            </div>

            <div className="flex items-center space-x-2 truncate">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{item.location}</span>
            </div>

            <div className="flex items-center space-x-2">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>
                {item.type === 'lost' ? 'Lost on ' : 'Found on '}
                {new Date(item.date).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </span>
            </div>
          </div>

          {/* Card Actions */}
          <div className="pt-2 flex items-center space-x-2">
            <Link
              to={`/item/${item.id}`}
              className="flex-1 text-center py-2 px-3 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              View Details
            </Link>

            {isLost && !isOwner && !isReturned && (
              <button
                type="button"
                id={`contact-btn-${item.id}`}
                onClick={() => setContactOpen(true)}
                className="py-2 px-3 rounded-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-xs flex items-center space-x-1"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Contact</span>
              </button>
            )}

            {!isLost && !isOwner && !isReturned && (
              <button
                type="button"
                id={`claim-btn-${item.id}`}
                onClick={() => setClaimOpen(true)}
                className="py-2 px-3 rounded-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-xs"
              >
                THIS MIGHT BE MINE
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Claim Modal */}
      {claimOpen && (
        <ClaimModal
          item={item}
          isOpen={claimOpen}
          onClose={() => setClaimOpen(false)}
          onSuccess={() => {
            setClaimOpen(false);
            if (onStatusChange) onStatusChange();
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

      {/* Contact Modal */}
      {contactOpen && (
        <ContactModal
          item={item}
          isOpen={contactOpen}
          onClose={() => setContactOpen(false)}
        />
      )}
    </>
  );
};
