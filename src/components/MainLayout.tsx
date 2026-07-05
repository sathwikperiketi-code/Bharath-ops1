import React, { useState } from 'react';
import { useApp, ViewType } from '../context/AppContext';
import { useTheme } from '../providers/ThemeProvider';
import {
  Bell,
  Search,
  ChevronDown,
  LogOut,
  User,
  Settings,
  Activity,
  Sparkles,
  Menu,
  X,
  Layers,
  Landmark,
  LayoutDashboard,
  Building,
  ArrowRightLeft,
  ChevronLeft,
  Moon,
  Sun,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  Package,
  Boxes,
  Truck,
  Users,
  Receipt,
  ShoppingCart,
  FileText,
  CreditCard,
  Calendar,
  HardDrive,
  Download,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Badge } from './ui/Badge';
import { useToast } from './ui/Toast';
import { Button } from './ui/Button';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const {
    user,
    organization,
    currentView,
    setCurrentView,
    logout,
    setIsCommandPaletteOpen,
    setIsNotificationsOpen,
    notifications,
  } = useApp();

  const { resolvedTheme, setTheme } = useTheme();
  const { showToast } = useToast();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Simulated Workspaces (Branches)
  const [activeBranch, setActiveBranch] = useState('Mumbai Hub (HQ)');
  const branches = [
    'Mumbai Hub (HQ)',
    'Delhi NCR Distribution Centre',
    'Chennai Export Port Terminal',
    'Bengaluru Core Tech Office',
  ];

  const unreadNotifs = notifications.filter((n) => !n.read && !n.archived).length;

  // Breadcrumbs title mapper
  const getBreadcrumbTitle = () => {
    switch (currentView) {
      case 'dashboard': return 'Operations Intelligence';
      case 'profile': return 'My Corporate Profile';
      case 'settings': return 'Workspace Settings & Policies';
      case 'audit-logs': return 'System Compliance Audits';
      case 'ai-assistant': return 'Bharat AI Advisor';
      case 'analytics': return 'Operations Analytics';
      case 'products': return 'Products Catalog';
      case 'inventory': return 'Stock Inventory';
      case 'warehouse': return 'Warehouse Nodes';
      case 'suppliers': return 'Registered Vendors';
      case 'customers': return 'Client Customers';
      case 'sales': return 'Sales Orders';
      case 'purchases': return 'Purchase Restocks';
      case 'billing': return 'GST Invoicing';
      case 'payments': return 'Cash Settlements';
      case 'employees': return 'Staff Directories';
      case 'attendance': return 'Shift Attendance';
      case 'assets': return 'Capital Assets';
      case 'reports': return 'Document Exports';
      case 'help-center': return 'Help Desk';
      case 'notifications': return 'System Alerts';
      default: return 'Core System';
    }
  };

  const menuSections = [
    {
      title: 'Core Workspace',
      items: [
        { id: 'dashboard', label: 'Operations Console', icon: <LayoutDashboard className="w-4.5 h-4.5" />, view: 'dashboard' as ViewType },
        { id: 'ai-assistant', label: 'Bharat AI Advisor', icon: <Sparkles className="w-4.5 h-4.5 text-blue-500" />, view: 'ai-assistant' as ViewType },
        { id: 'analytics', label: 'Operations Analytics', icon: <TrendingUp className="w-4.5 h-4.5" />, view: 'analytics' as ViewType },
      ]
    },
    {
      title: 'Material Ledger',
      items: [
        { id: 'products', label: 'Products Catalog', icon: <Package className="w-4.5 h-4.5" />, view: 'products' as ViewType },
        { id: 'inventory', label: 'Stock Inventory', icon: <Boxes className="w-4.5 h-4.5" />, view: 'inventory' as ViewType },
        { id: 'warehouse', label: 'Warehouse Nodes', icon: <Building className="w-4.5 h-4.5" />, view: 'warehouse' as ViewType },
        { id: 'suppliers', label: 'Registered Vendors', icon: <Truck className="w-4.5 h-4.5" />, view: 'suppliers' as ViewType },
        { id: 'customers', label: 'Client Customers', icon: <Users className="w-4.5 h-4.5" />, view: 'customers' as ViewType },
      ]
    },
    {
      title: 'Financial Ledger',
      items: [
        { id: 'billing', label: 'GST Invoicing', icon: <Receipt className="w-4.5 h-4.5" />, view: 'billing' as ViewType },
        { id: 'sales', label: 'Sales Orders', icon: <ShoppingCart className="w-4.5 h-4.5" />, view: 'sales' as ViewType },
        { id: 'purchases', label: 'Purchase Restocks', icon: <FileText className="w-4.5 h-4.5" />, view: 'purchases' as ViewType },
        { id: 'payments', label: 'Cash Settlements', icon: <CreditCard className="w-4.5 h-4.5" />, view: 'payments' as ViewType },
      ]
    },
    {
      title: 'HR & Assets',
      items: [
        { id: 'employees', label: 'Staff Directories', icon: <Users className="w-4.5 h-4.5" />, view: 'employees' as ViewType },
        { id: 'attendance', label: 'Shift Attendance', icon: <Calendar className="w-4.5 h-4.5" />, view: 'attendance' as ViewType },
        { id: 'assets', label: 'Capital Assets', icon: <HardDrive className="w-4.5 h-4.5" />, view: 'assets' as ViewType },
      ]
    },
    {
      title: 'Compliance & Tools',
      items: [
        { id: 'reports', label: 'Document Exports', icon: <Download className="w-4.5 h-4.5" />, view: 'reports' as ViewType },
        { id: 'audit-logs', label: 'Compliance Audits', icon: <Activity className="w-4.5 h-4.5" />, view: 'audit-logs' as ViewType },
        { id: 'help-center', label: 'Help Desk', icon: <HelpCircle className="w-4.5 h-4.5" />, view: 'help-center' as ViewType },
        { id: 'settings', label: 'Platform Settings', icon: <Settings className="w-4.5 h-4.5" />, view: 'settings' as ViewType },
      ]
    }
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 transition-colors">
      
      {/* --- SIDEBAR (Desktop) --- */}
      <aside
        className={`hidden md:flex flex-col shrink-0 border-r border-slate-200 bg-white/95 dark:border-slate-900 dark:bg-slate-950/95 backdrop-blur-md transition-all duration-300 relative ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Header Branding */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100 dark:border-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
              <div className="w-4 h-4 bg-white rounded-xs"></div>
            </div>
            {!sidebarCollapsed && (
              <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">
                Bharat ERP
              </span>
            )}
          </div>
          
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden md:flex absolute -right-3 top-5 w-6 h-6 border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 text-slate-500 rounded-full items-center justify-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 shadow-xs"
          >
            <ChevronLeft className={`w-3.5 h-3.5 transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Workspace Switcher */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-900/60 relative">
          {!sidebarCollapsed ? (
            <div>
              <button
                onClick={() => setWorkspaceMenuOpen(!workspaceMenuOpen)}
                className="cursor-pointer w-full p-2.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/40 dark:hover:bg-slate-900/80 border border-slate-150 dark:border-slate-900 rounded-xl flex items-center justify-between transition-all"
              >
                <div className="flex items-center gap-2 min-w-0 text-left">
                  <Building className="w-4 h-4 text-blue-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                      Operational Node
                    </p>
                    <p className="text-xs font-bold text-slate-750 dark:text-slate-100 truncate mt-1">
                      {activeBranch}
                    </p>
                  </div>
                </div>
                <ArrowRightLeft className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1" />
              </button>

              <AnimatePresence>
                {workspaceMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="absolute left-4 right-4 mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-30 py-1"
                  >
                    {branches.map((branch) => (
                      <button
                        key={branch}
                        onClick={() => {
                          setActiveBranch(branch);
                          setWorkspaceMenuOpen(false);
                          showToast('Workspace Node Shifted', `Active operational node set to ${branch}`, 'info');
                        }}
                        className={`cursor-pointer w-full text-left px-3 py-2 text-xs font-medium transition-colors ${
                          activeBranch === branch
                            ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-300 font-bold'
                            : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        {branch}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex justify-center">
              <button
                onClick={() => setSidebarCollapsed(false)}
                className="p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-900 rounded-xl text-blue-600"
              >
                <Building className="w-4.5 h-4.5" />
              </button>
            </div>
          )}
        </div>

        {/* Sidebar Menu Items */}
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto scrollbar-none">
          {menuSections.map((section) => (
            <div key={section.title} className="space-y-1">
              {!sidebarCollapsed && (
                <div className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3 mb-1.5">
                  {section.title}
                </div>
              )}
              {section.items.map((item) => {
                const isActive = currentView === item.view;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentView(item.view)}
                    className={`cursor-pointer w-full flex items-center px-3 py-1.5 rounded-xl transition-all ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-300 font-bold border-l-4 border-blue-600'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/40 font-medium'
                    }`}
                  >
                    <div className={`flex items-center gap-2.5 ${sidebarCollapsed ? 'mx-auto' : ''}`}>
                      {item.icon}
                      {!sidebarCollapsed && (
                        <span className="text-xs font-sans tracking-tight">{item.label}</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer Organization Profile Details */}
        <div className="mt-auto p-4 border-t border-slate-100 dark:border-slate-900/60">
          {!sidebarCollapsed ? (
            <div className="space-y-4">
              <div className="bg-slate-950 text-white rounded-xl p-3.5 border border-slate-800 relative overflow-hidden">
                <div className="absolute -bottom-8 -right-8 w-20 h-20 bg-blue-500/10 rounded-full blur-xl pointer-events-none" />
                <p className="text-[10px] font-bold text-blue-400 tracking-wider uppercase leading-none">
                  AI Compliance
                </p>
                <h4 className="text-xs font-bold text-white mt-1">Audit Continuous</h4>
                <p className="text-[9px] text-slate-400 mt-1 leading-relaxed">
                  Real-time ledger security analysis activated.
                </p>
              </div>

              <div className="flex items-center gap-3 px-1">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-orange-400 flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-sm">
                  {user?.fullName?.charAt(0) || 'A'}
                </div>
                <div className="min-w-0 text-left">
                  <p className="text-xs font-bold text-slate-800 dark:text-white truncate">
                    {user?.fullName || 'Arjun Sharma'}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {user?.role || 'Owner'} | {organization?.name || 'Bharat Corp'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-orange-400 flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-sm">
                {user?.fullName?.charAt(0) || 'A'}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* --- CONTENT CONTAINER --- */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        
        {/* --- STICKY HEADER --- */}
        <header className="h-16 border-b border-slate-200/50 bg-white/95 dark:border-slate-900 dark:bg-slate-950/95 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-20 shrink-0 transition-colors">
          
          <div className="flex items-center gap-3">
            {/* Mobile Sidebar Trigger */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-1.5 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-350 rounded-lg cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumbs */}
            <div className="flex items-center gap-1 text-slate-400 text-xs font-medium">
              <span className="text-slate-500 dark:text-slate-400 font-bold">Bharat ERP</span>
              <span>/</span>
              <span className="text-slate-900 dark:text-white font-semibold">
                {getBreadcrumbTitle()}
              </span>
            </div>
          </div>

          {/* Quick Search and Action Toolbar */}
          <div className="flex items-center gap-4">
            
            {/* Global Search Button Trigger */}
            <button
              onClick={() => setIsCommandPaletteOpen(true)}
              className="cursor-pointer hidden lg:flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200/60 dark:bg-slate-900/60 dark:hover:bg-slate-900 rounded-xl text-slate-400 dark:text-slate-500 text-xs border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-all w-60 text-left"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="flex-1">Search anything...</span>
              <kbd className="text-[9px] font-bold px-1.5 py-0.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded">
                Ctrl+K
              </kbd>
            </button>

            {/* GST Active Indicator */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-green-50/70 border border-green-100 text-green-700 dark:bg-green-900/10 dark:border-green-900/30 dark:text-green-300 text-[10px] font-bold rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              GST Portal Online
            </div>

            {/* Notification Bell with unread counter */}
            <button
              onClick={() => setIsNotificationsOpen(true)}
              className="p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-450 dark:hover:bg-slate-900 rounded-full relative cursor-pointer transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifs > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white font-bold text-[9px] flex items-center justify-center rounded-full">
                  {unreadNotifs}
                </span>
              )}
            </button>

            {/* Theme Toggle Button */}
            <button
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-450 dark:hover:bg-slate-900 rounded-full cursor-pointer transition-colors"
            >
              {resolvedTheme === 'dark' ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-purple-600" />}
            </button>

            {/* Profile Dropdown Trigger */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="cursor-pointer flex items-center gap-2 p-1 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-orange-400 flex items-center justify-center text-white font-bold text-xs shadow-xs shrink-0">
                  {user?.fullName?.charAt(0) || 'A'}
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <AnimatePresence>
                {profileDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl shadow-xl z-30 py-1 overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 text-left">
                      <p className="text-xs font-bold text-slate-800 dark:text-white truncate">
                        {user?.fullName}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5">
                        {user?.email}
                      </p>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          setCurrentView('profile');
                          setProfileDropdownOpen(false);
                        }}
                        className="cursor-pointer w-full text-left px-4 py-2.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors"
                      >
                        <User className="w-4 h-4 text-slate-400" /> My Profile
                      </button>
                      <button
                        onClick={() => {
                          setCurrentView('settings');
                          setProfileDropdownOpen(false);
                        }}
                        className="cursor-pointer w-full text-left px-4 py-2.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors"
                      >
                        <Settings className="w-4 h-4 text-slate-400" /> Business Config
                      </button>
                      <button
                        onClick={() => {
                          setCurrentView('audit-logs');
                          setProfileDropdownOpen(false);
                        }}
                        className="cursor-pointer w-full text-left px-4 py-2.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors"
                      >
                        <Activity className="w-4 h-4 text-slate-400" /> Audit Ledger
                      </button>
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-800 py-1">
                      <button
                        onClick={() => {
                          logout();
                          setProfileDropdownOpen(false);
                        }}
                        className="cursor-pointer w-full text-left px-4 py-2.5 text-xs text-rose-600 dark:text-rose-450 hover:bg-rose-50 dark:hover:bg-rose-950/20 flex items-center gap-2 transition-colors"
                      >
                        <LogOut className="w-4 h-4 text-rose-500" /> Sign Out Securely
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* --- SCROLLABLE SUB-VIEW AREA --- */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* --- MOBILE SIDEBAR DRAWER --- */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-950/20 backdrop-blur-xs"
            />

            {/* Mobile Panel Drawer */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-full max-w-xs h-full bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-900 relative z-10 flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-900 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                    <div className="w-4 h-4 bg-white rounded-xs" />
                  </div>
                  <span className="font-bold text-base text-slate-900 dark:text-white">Bharat ERP</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Menu */}
              <nav className="flex-1 px-4 py-6 space-y-5 overflow-y-auto text-left scrollbar-none">
                {menuSections.map((section) => (
                  <div key={section.title} className="space-y-1">
                    <div className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest px-4 mb-1.5">
                      {section.title}
                    </div>
                    {section.items.map((item) => {
                      const isActive = currentView === item.view;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            setCurrentView(item.view);
                            setMobileMenuOpen(false);
                          }}
                          className={`cursor-pointer w-full flex items-center gap-3 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                            isActive
                              ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-300 font-bold border-l-4 border-blue-600'
                              : 'text-slate-650 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/40'
                          }`}
                        >
                          {item.icon}
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </nav>

              <div className="p-6 border-t border-slate-100 dark:border-slate-900">
                <Button variant="outline" className="w-full" onClick={() => logout()}>
                  Sign Out Securely
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
