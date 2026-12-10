// src/context/CampusContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Campus, Category } from '../types';
import { api, DEFAULT_CAMPUSES, DEFAULT_CATEGORIES } from '../services/api';

interface CampusContextType {
  campuses: Campus[];
  categories: Category[];
  selectedCampusId: string;
  selectedCampus: Campus | undefined;
  setSelectedCampusId: (id: string) => void;
  loading: boolean;
  refreshData: () => Promise<void>;
  refreshCampuses: () => Promise<void>;
  refreshCategories: () => Promise<void>;
}

const CampusContext = createContext<CampusContextType | undefined>(undefined);

const ALL_CAMPUSES_OBJ: Campus = {
  id: 'all',
  name: 'All Campuses',
  shortCode: 'ALL',
  address: 'All Campuses',
  status: 'active'
};

export const CampusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [campuses, setCampuses] = useState<Campus[]>(DEFAULT_CAMPUSES);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [selectedCampusId, setSelectedCampusIdState] = useState<string>(() => {
    const saved = localStorage.getItem('findback_selected_campus');
    if (saved === 'svnit_surat') {
      localStorage.setItem('findback_selected_campus', 'all');
      return 'all';
    }
    return saved || 'all';
  });
  const [loading, setLoading] = useState<boolean>(true);

  const setSelectedCampusId = (id: string) => {
    setSelectedCampusIdState(id);
    localStorage.setItem('findback_selected_campus', id);
  };

  const loadInitial = async () => {
    try {
      const [camps, cats] = await Promise.all([api.getCampuses(), api.getCategories()]);
      if (camps && camps.length > 0) {
        setCampuses(camps);
      }
      if (cats && cats.length > 0) {
        setCategories(cats);
      }
      if (selectedCampusId !== 'all' && camps.length > 0 && !camps.some(c => c.id === selectedCampusId)) {
        setSelectedCampusId('all');
      }
    } catch (err) {
      console.warn('Campus data initialized with defaults:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitial();
  }, []);

  const selectedCampus = selectedCampusId === 'all'
    ? ALL_CAMPUSES_OBJ
    : (campuses.find(c => c.id === selectedCampusId) || ALL_CAMPUSES_OBJ);

  return (
    <CampusContext.Provider
      value={{
        campuses,
        categories,
        selectedCampusId,
        selectedCampus,
        setSelectedCampusId,
        loading,
        refreshData: loadInitial,
        refreshCampuses: loadInitial,
        refreshCategories: loadInitial
      }}
    >
      {children}
    </CampusContext.Provider>
  );
};

export const useCampus = () => {
  const context = useContext(CampusContext);
  if (!context) throw new Error('useCampus must be used within a CampusProvider');
  return context;
};
