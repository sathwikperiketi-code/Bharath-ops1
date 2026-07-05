import React from 'react';
import { ThemeProvider } from './providers/ThemeProvider';
import { ToastProvider } from './components/ui/Toast';
import { AppProvider, useApp } from './context/AppContext';
import { InventoryProvider } from './context/InventoryContext';
import { HrAssetProvider } from './context/HrAssetContext';
import { LandingView } from './views/LandingView';
import { AuthView } from './views/AuthView';
import { WelcomeView } from './views/WelcomeView';
import { MainLayout } from './components/MainLayout';
import { DashboardView } from './views/DashboardView';
import { ProfileView } from './views/ProfileView';
import { SettingsView } from './views/SettingsView';
import { AuditLogsView } from './views/AuditLogsView';
import { CommandPalette } from './components/CommandPalette';
import { NotificationCenter } from './components/NotificationCenter';
import {
  AiAssistantView,
  AnalyticsView,
  ProductsView,
  InventoryView,
  WarehouseView,
  SuppliersView,
  CustomersView,
  SalesView,
  PurchasesView,
  BillingView,
  PaymentsView,
  EmployeesView,
  AttendanceView,
  AssetsView,
  ReportsView,
  HelpCenterView,
  NotificationsView
} from './views/EnterpriseModulesView';

function RootAppContent() {
  const { currentView } = useApp();

  // Route to non-layout views
  if (currentView === 'landing') {
    return <LandingView />;
  }

  if (
    currentView === 'login' ||
    currentView === 'signup' ||
    currentView === 'forgot-password' ||
    currentView === 'otp' ||
    currentView === 'profile-setup' ||
    currentView === 'org-setup'
  ) {
    return <AuthView />;
  }

  if (currentView === 'welcome') {
    return <WelcomeView />;
  }

  // Route layout-enabled dashboard/settings/profile/audit-logs and enterprise module views
  return (
    <MainLayout>
      {currentView === 'dashboard' && <DashboardView />}
      {currentView === 'profile' && <ProfileView />}
      {currentView === 'settings' && <SettingsView />}
      {currentView === 'audit-logs' && <AuditLogsView />}
      {currentView === 'ai-assistant' && <AiAssistantView />}
      {currentView === 'analytics' && <AnalyticsView />}
      {currentView === 'products' && <ProductsView />}
      {currentView === 'inventory' && <InventoryView />}
      {currentView === 'warehouse' && <WarehouseView />}
      {currentView === 'suppliers' && <SuppliersView />}
      {currentView === 'customers' && <CustomersView />}
      {currentView === 'sales' && <SalesView />}
      {currentView === 'purchases' && <PurchasesView />}
      {currentView === 'billing' && <BillingView />}
      {currentView === 'payments' && <PaymentsView />}
      {currentView === 'employees' && <EmployeesView />}
      {currentView === 'attendance' && <AttendanceView />}
      {currentView === 'assets' && <AssetsView />}
      {currentView === 'reports' && <ReportsView />}
      {currentView === 'help-center' && <HelpCenterView />}
      {currentView === 'notifications' && <NotificationsView />}
    </MainLayout>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <InventoryProvider>
          <HrAssetProvider>
            <ThemeProvider>
              {/* Global UI Overlays */}
              <CommandPalette />
              <NotificationCenter />
              
              {/* Main Router Content */}
              <RootAppContent />
            </ThemeProvider>
          </HrAssetProvider>
        </InventoryProvider>
      </AppProvider>
    </ToastProvider>
  );
}
