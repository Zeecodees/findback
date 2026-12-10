// src/components/ImageUploadPicker.tsx
import React, { useRef, useState, useEffect } from 'react';
import { Upload, X, RefreshCw, CheckCircle2, Image as ImageIcon, Plus } from 'lucide-react';
import { getImageUrl } from '../utils/imageUrl';

interface ImageUploadPickerProps {
  currentImageUrl?: string;
  onImageSelected?: (imagePath: string) => void;
  onFileSelected?: (file: File | null) => void;
  onImageRemoved?: () => void;
}

export const ImageUploadPicker: React.FC<ImageUploadPickerProps> = ({
  currentImageUrl,
  onImageSelected,
  onFileSelected,
  onImageRemoved
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(() => {
    return currentImageUrl ? getImageUrl(currentImageUrl) : null;
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (currentImageUrl && !preview) {
      setPreview(getImageUrl(currentImageUrl));
    }
  }, [currentImageUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate extension & MIME type
    const validExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
    const validMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const fileName = file.name.toLowerCase();
    const hasValidExt = validExtensions.some(ext => fileName.endsWith(ext));
    const hasValidMime = validMimes.includes(file.type);

    if (!hasValidExt && !hasValidMime) {
      setError('Please select a valid image file (.jpg, .jpeg, .png, or .webp).');
      return;
    }

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size exceeds 5MB limit. Please select a smaller photo.');
      return;
    }

    setError(null);

    // Instant local preview
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    // Provide file to parent form for upload upon submission
    if (onFileSelected) {
      onFileSelected(file);
    }
    if (onImageSelected) {
      onImageSelected(objectUrl);
    }
  };

  const handleRemove = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (onFileSelected) {
      onFileSelected(null);
    }
    if (onImageRemoved) {
      onImageRemoved();
    }
    if (onImageSelected) {
      onImageSelected('');
    }
  };

  const handleTriggerPicker = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-3">
      {/* Native Windows File Picker Input */}
      <input
        ref={fileInputRef}
        type="file"
        id="item-photo-file-input"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {preview ? (
        <div className="relative rounded-2xl border-2 border-slate-200 overflow-hidden bg-slate-50 p-3">
          <div className="relative h-60 w-full rounded-xl overflow-hidden bg-slate-900/5 flex items-center justify-center">
            <img
              src={preview}
              alt="Item Preview"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="mt-3 flex items-center justify-between px-1">
            <div className="flex items-center space-x-1.5 text-xs text-emerald-600 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Image selected</span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                id="change-photo-btn"
                onClick={handleTriggerPicker}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center space-x-1.5 shadow-2xs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Change Image</span>
              </button>
              <button
                type="button"
                id="remove-photo-btn"
                onClick={handleRemove}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors flex items-center space-x-1.5 shadow-2xs"
              >
                <X className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onClick={handleTriggerPicker}
          className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl p-6 text-center cursor-pointer transition-all bg-slate-50/60 hover:bg-blue-50/30 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-white shadow-xs border border-slate-200 text-blue-600 flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform">
            <ImageIcon className="w-6 h-6" />
          </div>

          {/* Explicit "Add Image" button that opens file picker */}
          <button
            type="button"
            id="add-image-btn"
            onClick={(e) => {
              e.stopPropagation();
              handleTriggerPicker();
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs shadow-xs hover:bg-blue-700 transition-colors inline-flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Image</span>
          </button>

          <p className="text-xs text-slate-600 mt-2.5 font-medium">
            Click to browse and choose an image from your computer
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Supports .jpg, .jpeg, .png, .webp (up to 5MB)
          </p>
        </div>
      )}

      {error && (
        <p className="text-xs text-red-600 font-medium">{error}</p>
      )}
    </div>
  );
};
