import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';
import { User, Building2, Globe2, ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

export const ProfileView: React.FC = () => {
  const { user, organization, updateProfile, updateOrg } = useApp();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [language, setLanguage] = useState<any>(user?.language || 'en');

  const [orgName, setOrgName] = useState(organization?.name || '');
  const [orgGst, setOrgGst] = useState(organization?.gstNumber || '');
  const [orgState, setOrgState] = useState(organization?.state || 'Maharashtra');

  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingOrg, setLoadingOrg] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingProfile(true);
    const ok = await updateProfile({ fullName, phone, language });
    if (ok) {
      showToast('Personal Profile Saved', 'Updated settings successfully synchronized.', 'success');
    }
    setLoadingProfile(false);
  };

  const handleSaveOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingOrg(true);
    const ok = await updateOrg({ name: orgName, gstNumber: orgGst, state: orgState });
    if (ok) {
      showToast('Corporate Settings Synchronized', 'Corporate settings updated.', 'success');
    }
    setLoadingOrg(false);
  };

  return (
    <div className="space-y-6 text-left max-w-4xl">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          My Corporate Profile
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          Manage personal operational keys and corporate identity variables.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* PERSONAL PROFILE */}
        <Card variant="default">
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-blue-600" />
              <div>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Configure user identity and localized language.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <Input
                id="prof-name"
                type="text"
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                leftIcon={<User className="w-4 h-4" />}
                required
              />

              <Input
                id="prof-email"
                type="email"
                label="Registered Corporate Email (Read-Only)"
                value={user?.email || ''}
                leftIcon={<Mail className="w-4 h-4" />}
                disabled
              />

              <Input
                id="prof-phone"
                type="tel"
                label="Registered Mobile Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                leftIcon={<Phone className="w-4 h-4" />}
                required
              />

              <div className="space-y-1.5 text-left">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  User Interface Accent Accent
                </label>
                <select
                  value={language}
                  onChange={(e: any) => setLanguage(e.target.value)}
                  className="block w-full h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium transition-all text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-blue-500 outline-none"
                >
                  <option value="en">English (India)</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                  <option value="te">తెలుగు (Telugu)</option>
                  <option value="mr">मराठी (Marathi)</option>
                  <option value="gu">ગુજરાતી (Gujarati)</option>
                </select>
              </div>

              <div className="pt-2">
                <Button type="submit" variant="primary" className="w-full text-xs font-semibold" isLoading={loadingProfile}>
                  Save Personal Profile Details
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* CORPORATE IDENTITY */}
        <Card variant="default">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-purple-600" />
              <div>
                <CardTitle>Business Settings</CardTitle>
                <CardDescription>Update GST credentials and billing headquarters.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {organization ? (
              <form onSubmit={handleSaveOrg} className="space-y-4">
                <Input
                  id="prof-org-name"
                  type="text"
                  label="Corporate / Legal entity Name"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  leftIcon={<Building2 className="w-4 h-4" />}
                  required
                />

                <Input
                  id="prof-org-gst"
                  type="text"
                  label="Registered GSTIN Identification Number"
                  value={orgGst}
                  onChange={(e) => setOrgGst(e.target.value.toUpperCase())}
                  leftIcon={<ShieldCheck className="w-4 h-4" />}
                  maxLength={15}
                />

                <div className="space-y-1.5 text-left">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Primary Operations Headquarter State
                  </label>
                  <select
                    value={orgState}
                    onChange={(e) => setOrgState(e.target.value)}
                    className="block w-full h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium transition-all text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-blue-500 outline-none"
                  >
                    <option>Maharashtra</option>
                    <option>Delhi NCR</option>
                    <option>Tamil Nadu</option>
                    <option>Karnataka</option>
                    <option>Gujarat</option>
                    <option>Telangana</option>
                  </select>
                </div>

                <div className="p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-700 dark:text-slate-300">Active Billing Tier:</span>
                    <Badge variant="success">{organization?.billingPlan}</Badge>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                    This operating tier handles up to 15 user seats and continuous compliance validations.
                  </p>
                </div>

                <div className="pt-2">
                  <Button type="submit" variant="primary" className="w-full text-xs font-semibold" isLoading={loadingOrg}>
                    Save Business Profile Settings
                  </Button>
                </div>
              </form>
            ) : (
              <div className="py-12 text-center text-slate-400 text-xs font-sans">
                Corporate identity profile not initialized.
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
};
