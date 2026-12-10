// src/services/api.ts
import { User, Item, Claim, Campus, Category, Notification, FlaggedReport, CampusStats } from '../types';

// The PHP Backend URL base
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const DEFAULT_CAMPUSES: Campus[] = [
  {
    id: 'cp_patel',
    name: 'C. B. Patel Computer College',
    shortCode: 'CPCC',
    address: 'City Campus',
    status: 'active'
  },
  {
    id: 'scet_surat',
    name: 'Sarvajanik College of Engineering & Technology (SCET)',
    shortCode: 'SCET',
    address: 'Engineering Campus',
    status: 'active'
  },
  {
    id: 'svnit_surat',
    name: 'Sardar Vallabhbhai National Institute of Technology (SVNIT)',
    shortCode: 'SVNIT',
    address: 'Technology Campus',
    status: 'active'
  },
  {
    id: 'vnsgu_surat',
    name: 'Veer Narmad University (VNSGU)',
    shortCode: 'VNSGU',
    address: 'University Main Campus',
    status: 'active'
  }
];

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'electronics', name: 'Electronics', icon: 'Smartphone', status: 'active' },
  { id: 'wallet', name: 'Wallet', icon: 'Wallet', status: 'active' },
  { id: 'keys', name: 'Keys', icon: 'Key', status: 'active' },
  { id: 'documents', name: 'Documents', icon: 'FileText', status: 'active' },
  { id: 'bags', name: 'Bags', icon: 'ShoppingBag', status: 'active' },
  { id: 'books', name: 'Books', icon: 'BookOpen', status: 'active' },
  { id: 'accessories', name: 'Accessories', icon: 'Watch', status: 'active' },
  { id: 'clothing', name: 'Clothing', icon: 'Shirt', status: 'active' },
  { id: 'other', name: 'Other', icon: 'HelpCircle', status: 'active' }
];

export const DEFAULT_STATS: CampusStats = {
  totalReported: 5,
  totalItems: 5,
  foundItems: 3,
  lostItems: 2,
  returnedItems: 1,
  reunitedRate: 20,
  pendingClaims: 0
};

const DEFAULT_ITEMS: Item[] = [
  {
    id: 'item_001',
    type: 'lost',
    itemName: 'Blue Fastrack Water Bottle',
    categoryId: 'accessories',
    categoryName: 'Accessories',
    description: 'Stainless steel 750ml blue bottle with a slight dent on the bottom rim.',
    date: '2026-02-14',
    location: 'Computer Lab 3, 2nd Floor',
    campusId: 'cp_patel',
    campusName: 'C. B. Patel Computer College',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80',
    status: 'lost',
    userId: 'student_001',
    userName: 'Zeyad Shaikh',
    userEmail: 'zeyad.shaikh@example.com',
    createdAt: '2026-02-14 10:30:00'
  },
  {
    id: 'item_002',
    type: 'found',
    itemName: 'Calculus & Linear Algebra Textbook',
    categoryId: 'books',
    categoryName: 'Books',
    description: 'Hardcover engineering mathematics book with handwritten notes on page 42.',
    date: '2026-02-15',
    location: 'Central Library Reading Desk #14',
    campusId: 'cp_patel',
    campusName: 'C. B. Patel Computer College',
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
    status: 'found',
    userId: 'student_002',
    userName: 'Himanshu Patel',
    userEmail: 'himanshu@example.com',
    createdAt: '2026-02-15 14:15:00'
  },
  {
    id: 'item_003',
    type: 'found',
    itemName: 'Black HP Scientific Calculator',
    categoryId: 'electronics',
    categoryName: 'Electronics',
    description: 'HP 10s+ scientific calculator in black sliding case.',
    date: '2026-02-16',
    location: 'Seminar Hall A, Row 4',
    campusId: 'cp_patel',
    campusName: 'C. B. Patel Computer College',
    image: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=600&auto=format&fit=crop&q=80',
    status: 'found',
    userId: 'student_003',
    userName: 'Shivam Sharma',
    userEmail: 'shivam@example.com',
    createdAt: '2026-02-16 09:00:00'
  },
  {
    id: 'item_004',
    type: 'lost',
    itemName: 'Titan Brown Leather Wallet',
    categoryId: 'wallet',
    categoryName: 'Wallet',
    description: 'Brown bi-fold wallet containing student ID card and bus pass.',
    date: '2026-02-16',
    location: 'College Canteen area near juice corner',
    campusId: 'cp_patel',
    campusName: 'C. B. Patel Computer College',
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop&q=80',
    status: 'returned',
    userId: 'student_001',
    userName: 'Zeyad Shaikh',
    userEmail: 'zeyad.shaikh@example.com',
    createdAt: '2026-02-16 12:45:00'
  }
];

// Helper to get auth header from stored JWT token
function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('findback_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

// Fetch wrapper for PHP API endpoints
async function fetchAPI<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...(options.headers || {})
    }
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem('findback_token');
      localStorage.removeItem('findback_user');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('findback:auth-expired'));
      }
      const errorMsg = data?.message || 'Your session has expired. Please sign in again.';
      throw new Error(errorMsg);
    }
    const errorMsg = data?.message || data?.error || `Server returned error (HTTP ${res.status})`;
    throw new Error(errorMsg);
  }

  if (data && data.success === false) {
    throw new Error(data.message || data.error || 'Request failed');
  }

  return data as T;
}

// API Service Object communicating with PHP API & MongoDB
export const api = {
  // Campuses
  async getCampuses(): Promise<Campus[]> {
    try {
      const res = await fetchAPI<{ success: boolean; campuses: Campus[] }>('/campuses/list.php');
      return res.campuses && res.campuses.length > 0 ? res.campuses : DEFAULT_CAMPUSES;
    } catch {
      return DEFAULT_CAMPUSES;
    }
  },

  // Categories
  async getCategories(): Promise<Category[]> {
    try {
      const res = await fetchAPI<{ success: boolean; categories: Category[] }>('/categories/list.php');
      return res.categories && res.categories.length > 0 ? res.categories : DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  },

  // Items
  async getItems(params: {
    type?: string;
    search?: string;
    categoryId?: string;
    campusId?: string;
    status?: string;
    userId?: string;
    sort?: string;
  } = {}): Promise<{ items: Item[]; total: number }> {
    try {
      const query = new URLSearchParams();
      if (params.type && params.type !== 'all') query.append('type', params.type);
      if (params.search) query.append('search', params.search);
      if (params.categoryId && params.categoryId !== 'all') query.append('categoryId', params.categoryId);
      if (params.campusId && params.campusId !== 'all') query.append('campusId', params.campusId);
      if (params.status && params.status !== 'all') query.append('status', params.status);
      if (params.userId) query.append('userId', params.userId);
      if (params.sort) query.append('sort', params.sort);

      const queryString = query.toString();
      const endpoint = `/items/list.php${queryString ? `?${queryString}` : ''}`;
      const res = await fetchAPI<{ success: boolean; items: Item[]; total: number }>(endpoint);
      return { items: res.items || [], total: res.total || (res.items ? res.items.length : 0) };
    } catch (error) {
      console.error('Failed to load items from API:', error);
      return { items: [], total: 0 };
    }
  },

  async getItemById(id: string): Promise<Item | null> {
    try {
      const res = await fetchAPI<{ success: boolean; item: Item }>(`/items/get.php?id=${encodeURIComponent(id)}`);
      return res.item || null;
    } catch (error) {
      console.error('Failed to load item by ID:', error);
      return null;
    }
  },

  async createItem(data: Partial<Item>): Promise<{ success: boolean; item: Item; matchFound?: boolean; matchedItemName?: string }> {
    return await fetchAPI<{ success: boolean; item: Item; matchFound?: boolean; matchedItemName?: string }>('/items/create.php', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async updateItem(data: Partial<Item> & { id: string }): Promise<{ success: boolean; message: string }> {
    return await fetchAPI<{ success: boolean; message: string }>('/items/update.php', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async deleteItem(id: string): Promise<{ success: boolean; message: string }> {
    return await fetchAPI<{ success: boolean; message: string }>(`/items/delete.php?id=${encodeURIComponent(id)}`, {
      method: 'POST',
      body: JSON.stringify({ id })
    });
  },

  async getMatches(): Promise<{ lostItem: Partial<Item>; foundItem: Item; confidence: number }[]> {
    try {
      const res = await fetchAPI<{ success: boolean; matches: any[] }>('/items/matches.php');
      return res.matches || [];
    } catch {
      return [];
    }
  },

  // Image Upload to PHP Backend
  async uploadPhoto(file: File): Promise<string> {
    const token = localStorage.getItem('findback_token');
    const formData = new FormData();
    formData.append('photo', file);

    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}/items/upload.php`, {
      method: 'POST',
      headers,
      body: formData
    });

    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.success || (!data?.imagePath && !data?.url)) {
      throw new Error(data?.message || 'Failed to upload photo to server. Ensure PHP backend is running.');
    }

    return data.imagePath || data.url;
  },

  // Password Recovery
  async forgotPassword(email: string): Promise<{ success: boolean; message: string; resetToken?: string; resetLink?: string }> {
    return await fetchAPI<{ success: boolean; message: string; resetToken?: string; resetLink?: string }>('/auth/forgot_password.php', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  },

  async resetPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    return await fetchAPI<{ success: boolean; message: string }>('/auth/reset_password.php', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword })
    });
  },

  // User Profile
  async updateProfile(data: { name?: string; phone?: string; campusId?: string }): Promise<{ success: boolean; user: User }> {
    return await fetchAPI<{ success: boolean; user: User }>('/auth/me.php', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  // Claims
  async getClaims(type: 'my_claims' | 'received' | 'all' = 'all', campusId?: string): Promise<Claim[]> {
    try {
      const q = new URLSearchParams({ type });
      if (campusId && campusId !== 'all') q.append('campusId', campusId);
      const res = await fetchAPI<{ success: boolean; claims: Claim[] }>(`/claims/list.php?${q.toString()}`);
      return res.claims || [];
    } catch {
      return [];
    }
  },

  async createClaim(
    itemId: string,
    proofDescription: string,
    claimantPhone?: string,
    _user?: User,
    message?: string,
    contactInfo?: string
  ): Promise<{ success: boolean; message: string; claim?: Claim }> {
    return await fetchAPI<{ success: boolean; message: string; claim: Claim }>('/claims/create.php', {
      method: 'POST',
      body: JSON.stringify({ itemId, proofDescription, claimantPhone, message, contactInfo })
    });
  },

  async updateClaimStatus(claimId: string, status: 'accepted' | 'approved' | 'rejected', responseNote?: string): Promise<{ success: boolean; message: string }> {
    const normalizedStatus = status === 'approved' ? 'accepted' : status;
    return await fetchAPI<{ success: boolean; message: string }>('/claims/update.php', {
      method: 'POST',
      body: JSON.stringify({ claimId, status: normalizedStatus, responseNote })
    });
  },

  // Contact Reporter
  async contactReporter(itemId: string, message: string, contactInfo?: string): Promise<{ success: boolean; message: string }> {
    return await fetchAPI<{ success: boolean; message: string; contactRequest?: any }>('/items/contact.php', {
      method: 'POST',
      body: JSON.stringify({ itemId, message, contactInfo })
    });
  },

  // Flagged Reports
  async flagReport(itemId: string, reason: string, details?: string, _user?: User): Promise<{ success: boolean; message: string }> {
    return await fetchAPI<{ success: boolean; message: string }>('/reports/flag.php', {
      method: 'POST',
      body: JSON.stringify({ itemId, reason, details })
    });
  },

  // Notifications
  async getNotifications(): Promise<{ notifications: Notification[]; unreadCount: number }> {
    try {
      const res = await fetchAPI<{ success: boolean; notifications: Notification[]; unreadCount: number }>('/notifications/list.php');
      return {
        notifications: res.notifications || [],
        unreadCount: res.unreadCount ?? (res.notifications ? res.notifications.filter(n => !n.read).length : 0)
      };
    } catch {
      return { notifications: [], unreadCount: 0 };
    }
  },

  async markNotificationRead(id?: string, all?: boolean): Promise<void> {
    try {
      await fetchAPI('/notifications/mark_read.php', {
        method: 'POST',
        body: JSON.stringify({ id, all })
      });
    } catch {
      // safe ignore on preview
    }
  },

  // Statistics
  async getCampusStats(campusId?: string): Promise<CampusStats> {
    try {
      const query = campusId && campusId !== 'all' ? `?campusId=${encodeURIComponent(campusId)}` : '?campusId=all';
      const res = await fetchAPI<{ success: boolean; statistics: CampusStats }>(`/admin/statistics.php${query}`);
      return res.statistics || DEFAULT_STATS;
    } catch {
      return DEFAULT_STATS;
    }
  },

  // Admin APIs
  admin: {
    async getDashboard(campusId?: string): Promise<{
      stats: CampusStats;
      recentItems: Item[];
      recentClaims: Claim[];
    }> {
      try {
        const query = campusId && campusId !== 'all' ? `?campusId=${encodeURIComponent(campusId)}` : '';
        return await fetchAPI<{ success: boolean; stats: CampusStats; recentItems: Item[]; recentClaims: Claim[] }>(`/admin/dashboard.php${query}`);
      } catch {
        return { stats: DEFAULT_STATS, recentItems: [], recentClaims: [] };
      }
    },

    async getUsers(params: { search?: string; role?: string; campusId?: string } = {}): Promise<User[]> {
      try {
        const q = new URLSearchParams();
        if (params.search) q.append('search', params.search);
        if (params.role && params.role !== 'all') q.append('role', params.role);
        if (params.campusId && params.campusId !== 'all') q.append('campusId', params.campusId);

        const queryString = q.toString();
        const endpoint = `/admin/users.php${queryString ? `?${queryString}` : ''}`;
        const res = await fetchAPI<{ success: boolean; users: User[] }>(endpoint);
        return res.users || [];
      } catch {
        return [];
      }
    },

    async getUserDetails(userId: string): Promise<{
      user: User;
      lostItems: Item[];
      foundItems: Item[];
      claims: Claim[];
      returnedItems: Item[];
      notifications: Notification[];
    } | null> {
      try {
        const res = await fetchAPI<any>(`/admin/users.php?id=${encodeURIComponent(userId)}`);
        return res || null;
      } catch {
        return null;
      }
    },

    async toggleUserStatus(userId: string, status: 'active' | 'disabled'): Promise<void> {
      await fetchAPI('/admin/users.php', {
        method: 'POST',
        body: JSON.stringify({ id: userId, status })
      });
    },

    async deleteUser(userId: string): Promise<void> {
      await fetchAPI('/admin/users.php', {
        method: 'POST',
        body: JSON.stringify({ id: userId, action: 'delete' })
      });
    },

    async getFlags(): Promise<FlaggedReport[]> {
      try {
        const res = await fetchAPI<{ success: boolean; flags: FlaggedReport[] }>('/admin/flags.php');
        return res.flags || [];
      } catch {
        return [];
      }
    },

    async updateFlagStatus(flagId: string, status: 'reviewed' | 'dismissed' | 'actioned'): Promise<void> {
      await fetchAPI('/admin/flags.php', {
        method: 'POST',
        body: JSON.stringify({ flagId, status })
      });
    },

    async addCampus(name: string, shortCode: string, address: string): Promise<Campus> {
      const res = await fetchAPI<{ success: boolean; campus: Campus }>('/admin/campuses.php', {
        method: 'POST',
        body: JSON.stringify({ action: 'create', name, shortCode, address })
      });
      return res.campus;
    },

    async addCategory(name: string, icon: string = 'HelpCircle'): Promise<Category> {
      const res = await fetchAPI<{ success: boolean; category: Category }>('/admin/categories.php', {
        method: 'POST',
        body: JSON.stringify({ action: 'create', name, icon })
      });
      return res.category;
    }
  }
};
