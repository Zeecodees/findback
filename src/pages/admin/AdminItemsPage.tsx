// src/pages/admin/AdminItemsPage.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useCampus } from '../../context/CampusContext';
import { Item, ItemStatus } from '../../types';
import {
  Package,
  Search,
  Filter,
  Trash2,
  Edit,
  ExternalLink,
  Building,
  Tag,
  CheckCircle2,
  AlertCircle,
  PlusCircle
} from 'lucide-react';
import { getImageUrl } from '../../utils/imageUrl';

export const AdminItemsPage: React.FC = () => {
  const { campuses, categories } = useCampus();
  const [items, setItems] = useState<Item[]>([]);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedCampus, setSelectedCampus] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await api.getItems({
        search,
        type: selectedType,
        status: selectedStatus,
        campusId: selectedCampus,
        categoryId: selectedCategory
      });
      setItems(res.items);
    } catch (err) {
      console.error('Error fetching admin items:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [search, selectedType, selectedStatus, selectedCampus, selectedCategory]);

  const handleStatusChange = async (itemId: string, newStatus: ItemStatus) => {
    try {
      await api.updateItem({ id: itemId, status: newStatus });
      await fetchItems();
    } catch (err: any) {
      alert(err.message || 'Error updating status.');
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this listing?')) return;
    try {
      await api.deleteItem(itemId);
      await fetchItems();
    } catch (err: any) {
      alert(err.message || 'Error deleting item.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
            <Package className="w-7 h-7 text-blue-600" />
            <span>Items &amp; Reports Moderation</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review, edit status, delete, and moderate all lost &amp; found listings across campuses.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Link
            to="/report/lost"
            className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-xs"
          >
            + Log Lost
          </Link>
          <Link
            to="/report/found"
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs"
          >
            + Log Found
          </Link>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-1 sm:col-span-2">
          <input
            type="text"
            placeholder="Search items, tags, locations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs p-2.5 pl-9 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
        </div>

        <div>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full text-xs p-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="all">All Types (Lost &amp; Found)</option>
            <option value="lost">Lost Only</option>
            <option value="found">Found Only</option>
          </select>
        </div>

        <div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full text-xs p-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="lost">Active Lost</option>
            <option value="found">Active Found</option>
            <option value="claimed">Claim In Progress</option>
            <option value="returned">Returned / Reunited</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div>
          <select
            value={selectedCampus}
            onChange={(e) => setSelectedCampus(e.target.value)}
            className="w-full text-xs p-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="all">All Campuses</option>
            {campuses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.shortCode})
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full text-xs p-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Items Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-6 py-3.5">Item Name / Photo</th>
                <th className="px-6 py-3.5">Type &amp; Category</th>
                <th className="px-6 py-3.5">Campus Location</th>
                <th className="px-6 py-3.5">Reporter</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-500">
                    Loading items catalog...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-500">
                    No items match the current filters.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        {item.image ? (
                          <img
                            src={getImageUrl(item.image)}
                            alt={item.itemName}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 font-bold text-xs shrink-0">
                            No Img
                          </div>
                        )}
                        <div className="min-w-0 max-w-xs">
                          <Link
                            to={`/item/${item.id}`}
                            className="font-bold text-slate-900 hover:text-blue-600 transition-colors block truncate"
                          >
                            {item.itemName}
                          </Link>
                          <p className="text-[11px] text-slate-400 truncate">
                            Date: {item.date}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            item.type === 'lost'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {item.type}
                        </span>
                        <p className="text-[11px] text-slate-500">{item.categoryName || item.categoryId}</p>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="space-y-0.5">
                        <p className="font-semibold text-slate-800 truncate max-w-[180px]">
                          {item.campusName || (campuses.find(c => c.id === item.campusId)?.name) || (item.campusId || 'Campus Unspecified')}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate max-w-[180px]">
                          {item.location}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">{item.userName}</p>
                      <p className="text-[11px] text-slate-400 truncate max-w-[150px]">{item.userEmail}</p>
                    </td>

                    <td className="px-6 py-4">
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value as ItemStatus)}
                        className={`text-[11px] font-bold rounded-lg px-2 py-1 border border-slate-200 focus:outline-none ${
                          item.status === 'returned'
                            ? 'bg-sky-50 text-sky-800'
                            : item.status === 'lost'
                            ? 'bg-red-50 text-red-800'
                            : 'bg-emerald-50 text-emerald-800'
                        }`}
                      >
                        <option value="lost">Lost</option>
                        <option value="found">Found</option>
                        <option value="claimed">Claimed</option>
                        <option value="returned">Returned / Closed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <Link
                          to={`/item/${item.id}`}
                          className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg"
                          title="View Public Page"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/edit-item/${item.id}`}
                          className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
                          title="Edit Listing"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
                          title="Delete Listing"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
