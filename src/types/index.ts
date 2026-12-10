// src/types/index.ts

export type UserRole = 'student' | 'admin';
export type ItemType = 'lost' | 'found';
export type ItemStatus = 'lost' | 'found' | 'claimed' | 'returned' | 'cancelled' | 'closed' | 'archived';
export type ClaimStatus = 'pending' | 'accepted' | 'approved' | 'rejected';
export type FlagStatus = 'pending' | 'reviewed' | 'dismissed' | 'actioned';

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  campusId: string;
  campusName?: string;
  cityId: string;
  status: 'active' | 'disabled';
  createdAt: string;
}

export interface Item {
  id: string;
  _id?: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  finderPhone?: string;
  campusId: string;
  campusName?: string;
  cityId?: string;
  itemName: string;
  categoryId: string;
  categoryName?: string;
  type: ItemType;
  description: string;
  location: string;
  date: string;
  additionalDetails?: string;
  image?: string;
  status: ItemStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface Claim {
  id: string;
  _id?: string;
  itemId: string;
  itemName?: string;
  itemImage?: string;
  claimantUserId: string;
  claimantName: string;
  claimantEmail: string;
  claimantPhone?: string;
  itemOwnerUserId: string;
  finderPhone?: string;
  proofDescription: string;
  proof?: string;
  message?: string;
  contactInfo?: string;
  status: ClaimStatus;
  responseNote?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Campus {
  id: string;
  _id?: string;
  cityId?: string;
  name: string;
  shortCode: string;
  address: string;
  status: 'active' | 'inactive';
  createdAt?: string;
}

export interface Category {
  id: string;
  _id?: string;
  name: string;
  icon?: string;
  status: 'active' | 'inactive';
  createdAt?: string;
}

export interface Notification {
  id: string;
  _id?: string;
  userId: string;
  title: string;
  message: string;
  type: 'match' | 'claim' | 'claim_accepted' | 'claim_rejected' | 'returned' | 'system' | 'contact';
  itemId?: string;
  claimId?: string;
  read: boolean;
  createdAt: string;
}

export interface ContactRequest {
  id: string;
  _id?: string;
  itemId: string;
  itemName?: string;
  itemType?: ItemType;
  senderUserId: string;
  senderName: string;
  senderEmail?: string;
  recipientUserId: string;
  recipientName: string;
  message: string;
  contactInfo?: string;
  status: 'sent' | 'read' | 'replied';
  createdAt: string;
  updatedAt?: string;
}

export interface FlaggedReport {
  id: string;
  _id?: string;
  itemId: string;
  reportedByUserId: string;
  reportedByName?: string;
  reason: string;
  details?: string;
  status: FlagStatus;
  createdAt: string;
  updatedAt?: string;
  item?: Partial<Item>;
}

export interface CampusStats {
  campusId?: string;
  name?: string;
  shortCode?: string;
  totalReported: number;
  totalItems: number;
  foundItems: number;
  lostItems: number;
  returnedItems: number;
  reunitedRate: number;
  pendingClaims: number;
  totalUsers?: number;
  flaggedReports?: number;
}
