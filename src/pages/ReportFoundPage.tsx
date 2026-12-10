// src/pages/ReportFoundPage.tsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCampus } from '../context/CampusContext';
import { api } from '../services/api';
import { ImageUploadPicker } from '../components/ImageUploadPicker';
import {
  CheckCircle,
  Building,
  MapPin,
  Calendar,
  Tag,
  FileText,
  AlertCircle,
  ArrowRight,
  Info,
  Sparkles
} from 'lucide-react';

export const ReportFoundPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { campuses, categories, selectedCampusId } = useCampus();

  const [itemName, setItemName] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'electronics');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [location, setLocation] = useState('');
  const initialCampus = (user?.campusId && user.campusId !== 'all')
    ? user.campusId
    : (selectedCampusId && selectedCampusId !== 'all' ? selectedCampusId : 'cp_patel');
  const [campusId, setCampusId] = useState(initialCampus);
  const [finderPhone, setFinderPhone] = useState(user?.phone || '');
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [image, setImage] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matchAlert, setMatchAlert] = useState<{ found: boolean; itemName?: string } | null>(null);
  const [createdItemId, setCreatedItemId] = useState<string | null>(null);

  if (!isAuthenticated || !user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
          <CheckCircle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Sign in to Report a Found Item</h2>
        <p className="text-xs text-slate-500">
          Sign into your student account so you can receive and approve ownership claims for found items safely.
        </p>
        <Link
          to="/login"
          className="inline-block px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700"
        >
          Sign In / Register
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || !location.trim()) {
      setError('Please provide the item name and where you found it on campus.');
      return;
    }

    const cleanFinderPhone = finderPhone.trim();
    if (!cleanFinderPhone || !/^[+]?[0-9\s\-()]{7,15}$/.test(cleanFinderPhone)) {
      setError('Please provide a valid Finder Contact Number (7-15 digits) so rightful owners can contact you.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let finalImageUrl = image.trim();
      if (selectedFile) {
        finalImageUrl = await api.uploadPhoto(selectedFile);
      }

      const activeCampusId = (campusId && campusId !== 'all')
        ? campusId
        : (user.campusId || campuses[0]?.id || 'cp_patel');

      const payload = {
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        finderPhone: cleanFinderPhone,
        campusId: activeCampusId,
        itemName: itemName.trim(),
        categoryId: categoryId || categories[0]?.id || 'electronics',
        type: 'found' as const,
        description: description.trim(),
        location: location.trim(),
        date,
        additionalDetails: additionalDetails.trim(),
        image: finalImageUrl
      };

      const res = await api.createItem(payload);
      if (res.success && res.item) {
        setCreatedItemId(res.item.id);
        if (res.matchFound) {
          setMatchAlert({ found: true, itemName: res.matchedItemName });
        } else {
          navigate(`/item/${res.item.id}`);
        }
      } else {
        setError('Failed to submit report. Please check required fields.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while creating report.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Title */}
      <div className="space-y-1 border-b border-slate-200 pb-5">
        <div className="flex items-center space-x-2">
          <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Report Found Item
          </h1>
        </div>
        <p className="text-xs text-slate-500">
          Found something on campus? Report it so the owner can search, verify ownership, and claim it back.
        </p>
      </div>

      {/* Match Alert Notification Modal / Banner */}
      {matchAlert?.found && createdItemId && (
        <div className="p-5 bg-emerald-50 border-2 border-emerald-300 rounded-2xl space-y-3 animate-in fade-in">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="space-y-1 flex-1">
              <h3 className="text-sm font-bold text-emerald-900">
                Matching Lost Report Detected!
              </h3>
              <p className="text-xs text-emerald-800 leading-relaxed">
                A student has reported losing a similar item: <strong className="font-semibold">{matchAlert.itemName}</strong>. FindBack has alerted them to check this listing.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3 pt-2">
            <Link
              to="/dashboard"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold"
            >
              Go to Dashboard Claims
            </Link>
            <Link
              to={`/item/${createdItemId}`}
              className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-semibold"
            >
              View Listing
            </Link>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
        {/* User Identity Auto-Attachment Notice */}
        <div className="flex items-center space-x-3 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
          <Info className="w-4 h-4 text-emerald-600 shrink-0" />
          <div>
            <span>Reporting as Finder: <strong className="text-slate-800">{user.name}</strong> ({user.email})</span>
            <span className="text-slate-400 block text-[11px]">Identity and campus credentials attached automatically.</span>
          </div>
        </div>

        {/* 1. Item Name & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Item Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="found-item-name"
              required
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="e.g. Black Leather Wallet, Silver Casio Watch, Physics Notebook"
              className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              id="found-category-select"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full text-xs p-3 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 2. Campus & Location Found */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              College Campus <span className="text-red-500">*</span>
            </label>
            <select
              id="found-campus-select"
              value={campusId}
              onChange={(e) => setCampusId(e.target.value)}
              className="w-full text-xs p-3 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              {campuses.map((camp) => (
                <option key={camp.id} value={camp.id}>
                  {camp.name} ({camp.shortCode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Location Found on Campus <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="found-location"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Ground Floor Corridor bench, Library table 4, Parking Area"
              className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* 3. Date Found */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Date Found <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              id="found-date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Finder Contact Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              id="found-finder-phone"
              required
              value={finderPhone}
              onChange={(e) => setFinderPhone(e.target.value)}
              placeholder="e.g. +91 98765 43210 or 9876543210"
              className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
            <p className="text-[10px] text-slate-500 mt-1">
              Kept private; shared only with verified claimants through an authorized claim.
            </p>
          </div>
        </div>

        {/* 4. Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            General Description
          </label>
          <textarea
            rows={3}
            id="found-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Color, brand, general appearance. (Tip: Do not reveal ALL secret contents so claimants can prove ownership)."
            className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        {/* 5. Additional Notes for Safe Keeping */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Storage / Safe Keeping Notes (Optional)
          </label>
          <textarea
            rows={2}
            id="found-additional-details"
            value={additionalDetails}
            onChange={(e) => setAdditionalDetails(e.target.value)}
            placeholder="e.g. Deposited with College Security Office, or kept safely in my bag to hand over on campus."
            className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        {/* 6. Photo Upload Picker */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Upload Photo of Found Item (Optional)
          </label>
          <ImageUploadPicker
            currentImageUrl={image}
            onFileSelected={(file) => setSelectedFile(file)}
            onImageSelected={(url) => setImage(url)}
            onImageRemoved={() => {
              setImage('');
              setSelectedFile(null);
            }}
          />
        </div>

        {/* Submit CTA */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
          <Link
            to="/found"
            className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            id="submit-found-report-btn"
            className="px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50 flex items-center space-x-2"
          >
            <span>{loading ? 'Submitting Report...' : 'Publish Found Report'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
