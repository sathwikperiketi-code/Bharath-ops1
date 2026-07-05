export type UserRole =
  | 'Owner'
  | 'Admin'
  | 'Manager'
  | 'Warehouse Staff'
  | 'Cashier'
  | 'Salesperson'
  | 'Procurement Manager'
  | 'HR'
  | 'Auditor';

export interface Permission {
  id: string;
  name: string;
  description: string;
  module: 'inventory' | 'sales' | 'finance' | 'procurement' | 'hr' | 'admin' | 'ai' | 'general';
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  organizationId: string | null;
  avatarUrl?: string;
  phone?: string;
  language: 'en' | 'hi' | 'ta' | 'te' | 'mr' | 'gu';
  status: 'active' | 'pending_verification' | 'pending_profile' | 'suspended';
  preferences: {
    notifications: {
      email: boolean;
      push: boolean;
      whatsapp: boolean;
      sms: boolean;
    };
    marketing: boolean;
  };
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  gstNumber?: string;
  businessType: string;
  state: string;
  billingPlan: 'Free Trial' | 'Growth' | 'Enterprise';
  createdAt: string;
}

export interface Session {
  id: string;
  userId: string;
  device: string;
  browser: string;
  ipAddress: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  priority: 'info' | 'warning' | 'high';
  read: boolean;
  archived: boolean;
  type: 'security' | 'inventory' | 'billing' | 'system' | 'sales';
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high';
  isAIAudited: boolean;
  aiAnalysis?: string;
}

export type Theme = 'light' | 'dark' | 'system';
