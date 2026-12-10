// src/pages/admin/AdminCategoriesPage.tsx
import React, { useState } from 'react';
import { useCampus } from '../../context/CampusContext';
import { api } from '../../services/api';
import { Category } from '../../types';
import {
  Tag,
  Plus,
  Smartphone,
  Wallet,
  Key,
  FileText,
  ShoppingBag,
  BookOpen,
  Watch,
  Shirt,
  HelpCircle,
  CheckCircle2
} from 'lucide-react';

const ICON_COMPONENTS: Record<string, any> = {
  Smartphone,
  Wallet,
  Key,
  FileText,
  ShoppingBag,
  BookOpen,
  Watch,
  Shirt,
  HelpCircle
};

export const AdminCategoriesPage: React.FC = () => {
  const { categories, refreshCategories } = useCampus();
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('HelpCircle');
  const [loading, setLoading] = useState(false);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);

    try {
      await api.admin.addCategory(name, icon);
      await refreshCategories();
      setName('');
      setIcon('HelpCircle');
      setShowAddModal(false);
    } catch (err: any) {
      alert(err.message || 'Error adding category');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
            <Tag className="w-7 h-7 text-emerald-600" />
            <span>Category Taxonomies</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Standard classification categories for items lost &amp; found on college campuses.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Category</span>
        </button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category) => {
          const IconComponent = (ICON_COMPONENTS as any)[category.icon] || HelpCircle;
          return (
            <div
              key={category.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between"
            >
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold shrink-0">
                  <IconComponent className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{category.name}</h3>
                  <p className="font-mono text-[10px] text-slate-400">Slug: {category.id}</p>
                </div>
              </div>

              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">
                {category.status || 'Active'}
              </span>
            </div>
          );
        })}
      </div>

      {/* Add Category Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 space-y-5 border border-slate-200 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Add New Category</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-xs font-bold text-slate-400 hover:text-slate-600"
              >
                ✕ Close
              </button>
            </div>

            <form onSubmit={handleAddCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Category Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sports Equipment"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Lucide Icon Identifier
                </label>
                <select
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Smartphone">Smartphone (Electronics)</option>
                  <option value="Wallet">Wallet</option>
                  <option value="Key">Key</option>
                  <option value="FileText">FileText (Documents/IDs)</option>
                  <option value="ShoppingBag">ShoppingBag (Bags/Backpacks)</option>
                  <option value="BookOpen">BookOpen (Books/Stationery)</option>
                  <option value="Watch">Watch (Accessories)</option>
                  <option value="Shirt">Shirt (Clothing)</option>
                  <option value="HelpCircle">HelpCircle (Other)</option>
                </select>
              </div>

              <div className="pt-3 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors shadow-xs disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
