// src/pages/LostPage.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Item } from '../types';
import { api } from '../services/api';
import { useCampus } from '../context/CampusContext';
import { ItemCard } from '../components/ItemCard';
import { Search, Filter, PlusCircle, HelpCircle, ArrowUpDown, X } from 'lucide-react';

export const LostPage: React.FC = () => {
  const { campuses, categories, selectedCampusId, setSelectedCampusId } = useCampus();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>('all');
  const [campusId, setCampusId] = useState<string>(selectedCampusId || 'all');
  const [status, setStatus] = useState<string>('all');
  const [sort, setSort] = useState<string>('newest');

  useEffect(() => {
    setCampusId(selectedCampusId || 'all');
  }, [selectedCampusId]);

  const fetchLostItems = async () => {
    setLoading(true);
    try {
      const res = await api.getItems({
        type: 'lost',
        search: searchTerm,
        categoryId: categoryId !== 'all' ? categoryId : undefined,
        campusId: campusId !== 'all' ? campusId : undefined,
        status: status !== 'all' ? status : undefined,
        sort
      });
      setItems(res.items);
    } catch (err) {
      console.error('Error loading lost items:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLostItems();
  }, [categoryId, campusId, status, sort]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchLostItems();
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setCategoryId('all');
    setCampusId('all');
    setSelectedCampusId('all');
    setStatus('all');
    setSort('newest');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></span>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Lost Items
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Browse all items reported lost by students across campus locations.
          </p>
        </div>

        <Link
          to="/report/lost"
          id="lost-page-report-btn"
          className="px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-red-600 hover:bg-red-700 transition-colors shadow-sm flex items-center justify-center space-x-2"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Report Lost Item</span>
        </Link>
      </div>

      {/* Filter & Search Controls Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative">
          <input
            type="text"
            id="lost-search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by item name, location (e.g. library, lab), or keywords..."
            className="w-full text-xs p-3 pl-10 pr-24 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <button
            type="submit"
            className="absolute right-2 top-2 px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold"
          >
            Search
          </button>
        </form>

        {/* Dropdown Filters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {/* Category Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white text-slate-800 focus:ring-2 focus:ring-red-500 focus:outline-none"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Campus Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Campus
            </label>
            <select
              value={campusId}
              onChange={(e) => {
                const val = e.target.value;
                setCampusId(val);
                setSelectedCampusId(val);
              }}
              className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white text-slate-800 focus:ring-2 focus:ring-red-500 focus:outline-none"
            >
              <option value="all">All Campuses</option>
              {campuses.map((camp) => (
                <option key={camp.id} value={camp.id}>
                  {camp.shortCode} - {camp.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white text-slate-800 focus:ring-2 focus:ring-red-500 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="lost">Currently Lost</option>
              <option value="returned">Returned / Reunited</option>
              <option value="closed">Closed / Archived</option>
            </select>
          </div>

          {/* Sort Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Sort By
            </label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white text-slate-800 focus:ring-2 focus:ring-red-500 focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Item Listings Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-80 bg-slate-100 animate-pulse rounded-2xl"></div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8 space-y-3">
          <HelpCircle className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No lost items found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search query, selecting "All Campuses", or clear active filters.
          </p>
          <div className="pt-2 flex items-center justify-center space-x-3">
            <button
              type="button"
              onClick={handleClearFilters}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
            >
              Clear Filters
            </button>
            <Link
              to="/report/lost"
              className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl"
            >
              Report a Lost Item
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>Showing <strong>{items.length}</strong> lost item reports</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} onStatusChange={fetchLostItems} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
