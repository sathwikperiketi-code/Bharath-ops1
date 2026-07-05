import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../providers/ThemeProvider';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';
import { Settings, BellRing, Shield, Sliders, Smartphone, Laptop, Trash2, Check, RefreshCw, Sun, Moon } from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { user, updateProfile, addAuditLog } = useApp();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();

  const [emailNotif, setEmailNotif] = useState(user?.preferences?.notifications?.email ?? true);
  const [pushNotif, setPushNotif] = useState(user?.preferences?.notifications?.push ?? true);
  const [whatsappNotif, setWhatsappNotif] = useState(user?.preferences?.notifications?.whatsapp ?? false);
  const [smsNotif, setSmsNotif] = useState(user?.preferences?.notifications?.sms ?? false);

  const [loading, setLoading] = useState(false);

  // Active Device sessions state
  const [activeSessions, setActiveSessions] = useState([
    { id: 'sess-1', device: 'MacBook Pro 16"', browser: 'Chrome 125.0', ip: '192.168.1.45', location: 'Mumbai, IN', current: true },
    { id: 'sess-2', device: 'iPhone 15 Pro Max', browser: 'Safari Mobile', ip: '103.45.12.98', location: 'Delhi, IN', current: false },
    { id: 'sess-3', device: 'Linux Ubuntu Workstation', browser: 'Firefox Quantum', ip: '185.90.45.12', location: 'Frankfurt, DE (Compliance Audit)', current: false },
  ]);

  const handleSaveNotifications = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const ok = await updateProfile({
      preferences: {
        notifications: {
          email: emailNotif,
          push: pushNotif,
          whatsapp: whatsappNotif,
          sms: smsNotif,
        },
        marketing: false,
      },
    });
    if (ok) {
      addAuditLog('Notification Preferences Adjusted', 'Updated push/WhatsApp compliance notification variables.', 'low');
    }
    setLoading(false);
  };

  const handleTerminateSession = (id: string, name: string) => {
    setActiveSessions((prev) => prev.filter((s) => s.id !== id));
    addAuditLog('Device Session Terminated', `Forced logout of active device session: ${name}.`, 'medium');
    showToast('Session Terminated', `Logged out and terminated active session: ${name}`, 'success');
  };

  return (
    <div className="space-y-6 text-left max-w-4xl">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Platform Settings & Configurations
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          Manage system compliance notification parameters, active device sessions, and integration tokens.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* THEME & PERSONALIZATION */}
        <Card variant="default" className="md:col-span-2">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900 mb-4">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-blue-600" />
              <div>
                <CardTitle>Theme & Personalization</CardTitle>
                <CardDescription>Select your preferred system interface design and appearance.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { id: 'light' as const, label: 'Light Theme', desc: 'Crisp white canvas with soft blue and charcoal elements.', icon: <Sun className="w-5 h-5 text-amber-500" /> },
                { id: 'dark' as const, label: 'Dark Theme', desc: 'Eye-safe deep gray canvas with rich neon accents.', icon: <Moon className="w-5 h-5 text-purple-500" /> },
                { id: 'system' as const, label: 'System Theme', desc: 'Syncs automatically with your operating system preferences.', icon: <Laptop className="w-5 h-5 text-slate-500" /> },
              ].map((t) => {
                const isActive = theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTheme(t.id);
                      showToast('Appearance Updated', `Switched theme to ${t.label}.`, 'success');
                      addAuditLog('Appearance Mode Changed', `Workspace visual interface changed to ${t.label}.`, 'low');
                    }}
                    className={`cursor-pointer text-left p-4 rounded-xl border transition-all duration-200 flex flex-col gap-3 ${
                      isActive
                        ? 'border-blue-600 bg-blue-50/10 dark:border-blue-500 dark:bg-blue-950/10 ring-2 ring-blue-500/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white/40 dark:border-slate-800 dark:hover:border-slate-700 dark:bg-slate-900/40'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
                        {t.icon}
                      </div>
                      {isActive && (
                        <span className="w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                          ✓
                        </span>
                      )}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-white">{t.label}</h4>
                      <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">{t.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* NOTIFICATION PARAMETERS */}
        <Card variant="default">
          <CardHeader>
            <div className="flex items-center gap-2">
              <BellRing className="w-5 h-5 text-blue-600" />
              <div>
                <CardTitle>System Notifications</CardTitle>
                <CardDescription>Configure how high priority audits are dispatched.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveNotifications} className="space-y-5">
              
              <div className="space-y-3">
                {[
                  { label: 'Corporate Email Alerts', desc: 'Send daily audit summary ledgers and security sign-in warnings.', state: emailNotif, setState: setEmailNotif },
                  { label: 'Real-time Push Alerts', desc: 'Send immediate alerts upon stock discrepancy detections.', state: pushNotif, setState: setPushNotif },
                  { label: 'WhatsApp Compliance Reminders', desc: 'Transmit critical tax filing timeline updates on WhatsApp.', state: whatsappNotif, setState: setWhatsappNotif },
                  { label: 'SMS Backup Alerts', desc: 'Carrier network fail-safe alerts for critical system updates.', state: smsNotif, setState: setSmsNotif },
                ].map((item, idx) => (
                  <label key={idx} className="flex gap-3 items-start select-none cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-900/40 p-2 rounded-lg transition-colors">
                    <input
                      type="checkbox"
                      checked={item.state}
                      onChange={(e) => item.setState(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 mt-0.5"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-white">{item.label}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">{item.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-900">
                <Button type="submit" variant="primary" className="w-full text-xs font-semibold" isLoading={loading}>
                  Save Dispatch Parameters <Check className="ml-1.5 w-4.5 h-4.5" />
                </Button>
              </div>

            </form>
          </CardContent>
        </Card>

        {/* SECURITY & DEVICE SESSIONS */}
        <Card variant="default" className="flex flex-col">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-purple-600" />
              <div>
                <CardTitle>Active device Sessions</CardTitle>
                <CardDescription>Manage active authenticated system devices.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-between space-y-4">
            
            <div className="space-y-3">
              {activeSessions.map((sess) => (
                <div key={sess.id} className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-xl flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-start gap-2.5">
                    {sess.device.includes('iPhone') ? <Smartphone className="w-5 h-5 text-slate-400 mt-0.5" /> : <Laptop className="w-5 h-5 text-slate-400 mt-0.5" />}
                    <div className="text-left">
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-bold text-slate-850 dark:text-white">{sess.device}</h4>
                        {sess.current && <Badge variant="success" size="sm">Current</Badge>}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">{sess.browser} • {sess.ip}</p>
                      <p className="text-[9px] text-slate-400 mt-0.5 font-medium italic">↳ Located: {sess.location}</p>
                    </div>
                  </div>

                  {!sess.current && (
                    <button
                      onClick={() => handleTerminateSession(sess.id, sess.device)}
                      className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer transition-colors"
                      title="Force Signout"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-900 space-y-2">
              <div className="flex justify-between items-center text-[10px] text-slate-450 font-medium">
                <span>Safe session lock is active</span>
                <span>UTC Active: 2026-07-05</span>
              </div>
              <Button
                variant="outline"
                className="w-full text-xs font-semibold bg-white/40"
                onClick={() => {
                  showToast('Security Ledger Rotated', 'Regenerated private system tokens.', 'info');
                  addAuditLog('System Tokens Rotated', 'Manual rotation of private system credentials initiated.', 'medium');
                }}
              >
                Rotate Security Token keys
              </Button>
            </div>

          </CardContent>
        </Card>

      </div>
    </div>
  );
};
