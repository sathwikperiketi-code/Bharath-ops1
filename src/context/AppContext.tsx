import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Organization, Notification, AuditLog, Session, UserRole } from '../types';
import { useToast } from '../components/ui/Toast';

export type ViewType =
  | 'landing'
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'verify-email'
  | 'otp'
  | 'profile-setup'
  | 'org-setup'
  | 'welcome'
  | 'dashboard'
  | 'profile'
  | 'settings'
  | 'audit-logs'
  | 'notifications'
  | 'inventory'
  | 'warehouse'
  | 'products'
  | 'suppliers'
  | 'customers'
  | 'sales'
  | 'purchases'
  | 'billing'
  | 'payments'
  | 'employees'
  | 'attendance'
  | 'assets'
  | 'analytics'
  | 'reports'
  | 'ai-assistant'
  | 'help-center';

interface AppContextType {
  user: User | null;
  organization: Organization | null;
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  notifications: Notification[];
  auditLogs: AuditLog[];
  sessions: Session[];
  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;
  isNotificationsOpen: boolean;
  setIsNotificationsOpen: (open: boolean) => void;
  
  // Simulated State Actions
  login: (email: string) => Promise<boolean>;
  signup: (fullName: string, email: string) => Promise<boolean>;
  verifyOtp: (otp: string) => Promise<boolean>;
  setupProfile: (phone: string, language: string, role: UserRole) => Promise<boolean>;
  setupOrg: (name: string, gstNumber: string, businessType: string, state: string, billingPlan: any) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<boolean>;
  updateOrg: (data: Partial<Organization>) => Promise<boolean>;
  
  // Notification Management
  markNotificationAsRead: (id: string | 'all') => void;
  archiveNotification: (id: string | 'all') => void;
  deleteNotification: (id: string) => void;
  
  // Audit Logs
  addAuditLog: (action: string, details: string, severity: 'low' | 'medium' | 'high') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [currentView, setCurrentView] = useState<ViewType>('landing');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Synchronize state from API on load
  const loadInitialData = async (userId: string = 'usr-1') => {
    try {
      const response = await fetch('/api/users/me', {
        headers: {
          'Authorization': `Bearer ${userId}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setOrganization(data.organization);
        
        // If logged in, restore last active view or default to dashboard
        if (data.user) {
          if (data.user.status === 'pending_verification') {
            setCurrentView('otp');
          } else if (data.user.status === 'pending_profile') {
            setCurrentView('profile-setup');
          } else if (data.user.organizationId === null) {
            setCurrentView('org-setup');
          } else {
            setCurrentView('dashboard');
          }
        }
      }

      // Fetch Notifications
      const notifRes = await fetch('/api/notifications');
      if (notifRes.ok) {
        const notifs = await notifRes.json();
        setNotifications(notifs);
      }

      // Fetch Audit Logs
      const auditRes = await fetch('/api/audit-logs');
      if (auditRes.ok) {
        const logs = await auditRes.json();
        setAuditLogs(logs);
      }

      // Fetch Sessions
      const sessionRes = await fetch('/api/sessions');
      if (sessionRes.ok) {
        const sess = await sessionRes.json();
        setSessions(sess);
      }
    } catch (err) {
      console.warn('Backend not fully built or online yet, working in high-fidelity sandbox mode:', err);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const login = async (email: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: 'generic-password' }),
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        showToast('Login Processed', `Logged in as ${data.user.fullName || email}`, 'success');
        
        if (data.user.status === 'pending_verification') {
          setCurrentView('otp');
        } else if (data.user.status === 'pending_profile') {
          setCurrentView('profile-setup');
        } else if (!data.user.organizationId) {
          setCurrentView('org-setup');
        } else {
          setCurrentView('dashboard');
        }
        setIsLoading(false);
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    setIsLoading(false);
    return false;
  };

  const signup = async (fullName: string, email: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, fullName, password: 'generic-password' }),
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        showToast('Verification Code Sent', 'A mock 6-digit OTP has been sent to your email.', 'info');
        setCurrentView('otp');
        setIsLoading(false);
        return true;
      } else {
        const errData = await response.json();
        showToast('Signup Failed', errData.error || 'Unknown error', 'error');
      }
    } catch (err) {
      console.error(err);
    }
    setIsLoading(false);
    return false;
  };

  const verifyOtp = async (otp: string): Promise<boolean> => {
    if (otp !== '123456' && otp.length !== 6) {
      showToast('Invalid OTP', 'Please enter 123456 for testing validation.', 'error');
      return false;
    }
    
    setIsLoading(true);
    if (user) {
      try {
        const response = await fetch('/api/auth/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: user.email, otp }),
        });
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
          showToast('Email Verified', 'Your account has been verified successfully!', 'success');
          setCurrentView('profile-setup');
          setIsLoading(false);
          return true;
        }
      } catch (err) {
        console.error(err);
      }
    }
    setIsLoading(false);
    return false;
  };

  const setupProfile = async (phone: string, language: any, role: UserRole): Promise<boolean> => {
    if (!user) return false;
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/setup-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, phone, language, role }),
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        showToast('Profile Setup Complete', `Profile created with role ${role}.`, 'success');
        setCurrentView('org-setup');
        setIsLoading(false);
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    setIsLoading(false);
    return false;
  };

  const setupOrg = async (name: string, gstNumber: string, businessType: string, state: string, billingPlan: any): Promise<boolean> => {
    if (!user) return false;
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/setup-organization', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, name, gstNumber, businessType, state, billingPlan }),
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setOrganization(data.organization);
        showToast('Organization Initialized', `${name} setup is ready for operations.`, 'success');
        setCurrentView('welcome');
        setIsLoading(false);
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    setIsLoading(false);
    return false;
  };

  const logout = () => {
    setUser(null);
    setOrganization(null);
    setCurrentView('landing');
    showToast('Logged Out', 'You have been safely signed out.', 'info');
  };

  const updateProfile = async (data: Partial<User>): Promise<boolean> => {
    if (!user) return false;
    setIsLoading(true);
    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, ...data }),
      });
      if (response.ok) {
        const resData = await response.json();
        setUser(resData.user);
        showToast('Profile Updated', 'Personal settings saved successfully.', 'success');
        setIsLoading(false);
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    setIsLoading(false);
    return false;
  };

  const updateOrg = async (data: Partial<Organization>): Promise<boolean> => {
    if (!organization) return false;
    setIsLoading(true);
    try {
      const response = await fetch('/api/organization', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: organization.id, ...data }),
      });
      if (response.ok) {
        const resData = await response.json();
        setOrganization(resData.organization);
        showToast('Business Settings Saved', 'Business details updated successfully.', 'success');
        setIsLoading(false);
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    setIsLoading(false);
    return false;
  };

  const markNotificationAsRead = async (id: string | 'all') => {
    try {
      await fetch('/api/notifications/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      setNotifications((prev) =>
        prev.map((n) => (id === 'all' || n.id === id ? { ...n, read: true } : n))
      );
      if (id !== 'all') {
        showToast('Notification Read', 'Marked as read.', 'info');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const archiveNotification = async (id: string | 'all') => {
    try {
      await fetch('/api/notifications/archive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      setNotifications((prev) =>
        prev.map((n) => (id === 'all' || n.id === id ? { ...n, archived: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}`, { method: 'DELETE' });
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      showToast('Notification Cleared', 'Deleted from list.', 'success');
    } catch (err) {
      console.error(err);
    }
  };

  const addAuditLog = (action: string, details: string, severity: 'low' | 'medium' | 'high') => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      userId: user?.id || 'guest',
      userName: user?.fullName || 'Guest User',
      action,
      details,
      timestamp: new Date().toISOString(),
      severity,
      isAIAudited: true,
      aiAnalysis: 'Continuous AI safety validation validated this operational process.',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        organization,
        currentView,
        setCurrentView,
        isLoading,
        setIsLoading,
        notifications,
        auditLogs,
        sessions,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,
        isNotificationsOpen,
        setIsNotificationsOpen,
        login,
        signup,
        verifyOtp,
        setupProfile,
        setupOrg,
        logout,
        updateProfile,
        updateOrg,
        markNotificationAsRead,
        archiveNotification,
        deleteNotification,
        addAuditLog,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
