// src/components/CampusSelector.tsx
import React from 'react';
import { useCampus } from '../context/CampusContext';
import { Building, MapPin } from 'lucide-react';

interface CampusSelectorProps {
  label?: string;
  className?: string;
  showAllOption?: boolean;
  value?: string;
  onChange?: (campusId: string) => void;
}

export const CampusSelector: React.FC<CampusSelectorProps> = ({
  label = 'Select Campus',
  className = '',
  showAllOption = false,
  value,
  onChange
}) => {
  const { campuses, selectedCampusId, setSelectedCampusId } = useCampus();

  const activeValue = value !== undefined ? value : selectedCampusId;

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedCampusId(val);
    if (onChange) {
      onChange(val);
    }
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-slate-700 flex items-center space-x-1.5">
          <Building className="w-3.5 h-3.5 text-blue-600" />
          <span>{label}</span>
        </label>
      )}
      <div className="relative">
        <select
          id="campus-selector-dropdown"
          value={activeValue}
          onChange={handleChange}
          className="w-full text-xs font-medium bg-white text-slate-800 border border-slate-300 rounded-xl px-3.5 py-2.5 pr-8 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-xs cursor-pointer"
        >
          {showAllOption && <option value="all">All Campuses</option>}
          {campuses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.shortCode})
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  );
};
