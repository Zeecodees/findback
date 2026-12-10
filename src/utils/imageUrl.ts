// src/utils/imageUrl.ts

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const BACKEND_BASE = API_URL.replace(/\/api\/?$/, '');

const PLACEHOLDER_LOST = 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=600&q=80';
const PLACEHOLDER_FOUND = 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80';

export function getPlaceholderImage(type?: 'lost' | 'found' | string): string {
  return type === 'found' ? PLACEHOLDER_FOUND : PLACEHOLDER_LOST;
}

/**
 * Normalizes and resolves an image URL to work consistently across local,
 * staging, and production environments.
 * 
 * Handles:
 * - Data URLs and Blobs (e.g., data:image/...)
 * - External URLs (e.g., Unsplash, Cloudinary)
 * - Localhost references stored in DB (rewrites to current backend base)
 * - Relative upload paths (e.g., /uploads/items/...)
 * - Missing/empty image fallbacks
 */
export function getImageUrl(
  imagePath?: string | null,
  typeOrFallback?: 'lost' | 'found' | string
): string {
  const fallback =
    typeOrFallback === 'found' || typeOrFallback === 'lost'
      ? getPlaceholderImage(typeOrFallback)
      : typeOrFallback || PLACEHOLDER_LOST;

  if (!imagePath || !imagePath.trim()) {
    return fallback;
  }

  const clean = imagePath.trim();

  // If already a data URI or blob URL, return as is
  if (clean.startsWith('data:') || clean.startsWith('blob:')) {
    return clean;
  }

  // If pointing to localhost:8000 in database records, rewrite to configured backend origin
  if (clean.includes('localhost:8000/uploads/')) {
    const uploadIndex = clean.indexOf('/uploads/');
    if (uploadIndex !== -1) {
      return `${BACKEND_BASE}${clean.slice(uploadIndex)}`;
    }
  }

  // If already a full http(s) URL pointing elsewhere, return as is
  if (/^https?:\/\//i.test(clean)) {
    return clean;
  }

  // If relative path like /uploads/... or uploads/...
  const normalizedPath = clean.startsWith('/') ? clean : `/${clean}`;
  return `${BACKEND_BASE}${normalizedPath}`;
}
