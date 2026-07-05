import React, { useState } from 'react';
import { useApp, ViewType } from '../context/AppContext';
import { useTheme } from '../providers/ThemeProvider';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Mail, ShieldCheck, Lock, ArrowLeft, ArrowRight, UserCheck, HelpCircle, CheckCircle2, Building, RefreshCw, KeyRound, Check, CircleAlert, Globe, Phone, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from '../components/ui/Toast';

export const AuthView: React.FC = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const {
    currentView,
    setCurrentView,
    login,
    signup,
    verifyOtp,
    setupProfile,
    setupOrg,
    user,
    isLoading
  } = useApp();

  const { showToast } = useToast();

  // Signup State
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupRole, setSignupRole] = useState<'Owner' | 'Admin'>('Owner');

  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // OTP State
  const [otpCode, setOtpCode] = useState('');

  // Profile setup State
  const [profilePhone, setProfilePhone] = useState('');
  const [profileLanguage, setProfileLanguage] = useState<'en' | 'hi' | 'ta' | 'te' | 'mr' | 'gu'>('en');
  const [profileRole, setProfileRole] = useState<any>('Owner');

  // Org Setup State
  const [orgName, setOrgName] = useState('');
  const [orgGst, setOrgGst] = useState('');
  const [orgType, setOrgType] = useState('Manufacturing');
  const [orgState, setOrgState] = useState('Maharashtra');
  const [orgPlan, setOrgPlan] = useState<'Free Trial' | 'Growth' | 'Enterprise'>('Free Trial');

  // Forgot password state
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Password strength meter
  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return 0;
    let score = 0;
    if (pwd.length > 6) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
    return score;
  };

  const strength = getPasswordStrength(signupPassword || newPassword);
  const strengthLabels = ['Weak', 'Fair', 'Strong', 'Excellent'];
  const strengthColors = ['bg-rose-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'];

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail) {
      showToast('Validation Error', 'Please enter your registered business email', 'error');
      return;
    }
    const ok = await login(loginEmail);
    if (!ok) {
      showToast('Authentication Failed', 'Invalid credentials or user offline', 'error');
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupName || !signupEmail || !signupPassword) {
      showToast('Validation Error', 'All fields are required to register your business', 'error');
      return;
    }
    const ok = await signup(signupName, signupEmail);
    if (ok) {
      showToast('Verification Code Sent', 'Use 123456 as the validation OTP.', 'info');
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await verifyOtp(otpCode);
    if (!ok) {
      showToast('Incorrect Code', 'Test OTP is 123456.', 'error');
    }
  };

  const handleProfileSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profilePhone) {
      showToast('Validation Error', 'Mobile phone is required for GST validation checks', 'error');
      return;
    }
    await setupProfile(profilePhone, profileLanguage, profileRole);
  };

  const handleOrgSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName) {
      showToast('Validation Error', 'Organization Name is required', 'error');
      return;
    }
    await setupOrg(orgName, orgGst, orgType, orgState, orgPlan);
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      showToast('Validation Error', 'Please provide your email address', 'error');
      return;
    }
    showToast('Reset Instructions Sent', 'Verification OTP sent to ' + forgotEmail, 'info');
    setResetCode('');
    setCurrentView('otp'); // Redirect to verify reset code
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans flex items-center justify-center p-4 relative overflow-hidden transition-colors">
      {/* Visual Ambient Blur Accents */}
      <div className="absolute top-[-10%] left-[-10%] w-[45vw] h-[45vw] bg-blue-500/10 dark:bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[45vw] h-[45vw] bg-purple-500/10 dark:bg-purple-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Back navigation */}
        <div className="mb-6 flex justify-between items-center">
          <button
            onClick={() => setCurrentView('landing')}
            className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Landing Page
          </button>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-450 dark:hover:bg-slate-900 rounded-full cursor-pointer transition-colors"
              aria-label="Toggle Theme"
            >
              {resolvedTheme === 'dark' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-purple-600" />}
            </button>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-600 rounded-md flex items-center justify-center">
                <div className="w-2.5 h-2.5 bg-white rounded-xs" />
              </div>
              <span className="font-bold text-xs text-slate-800 dark:text-white">Bharat ERP</span>
            </div>
          </div>
        </div>

        <Card variant="glass" className="border border-white/60 dark:border-slate-900 shadow-2xl overflow-hidden">
          {/* Top accent bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600" />
          
          <CardContent className="p-8">
            <AnimatePresence mode="wait">
              
              {/* --- LOGIN SCREEN --- */}
              {currentView === 'login' && (
                <motion.div
                  key="login"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  <div className="text-left space-y-1">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Welcome back</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      Enter your credentials to manage active operations.
                    </p>
                  </div>

                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <Input
                      id="login-email"
                      type="email"
                      label="Business Email"
                      placeholder="e.g. arjun@bharatcorp.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      leftIcon={<Mail className="w-4 h-4" />}
                      required
                    />
                    
                    <Input
                      id="login-password"
                      type="password"
                      label="Security Password"
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      leftIcon={<Lock className="w-4 h-4" />}
                      required
                    />

                    <div className="flex items-center justify-between text-xs font-sans">
                      <label className="flex items-center gap-2 text-slate-600 dark:text-slate-400 select-none cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded border-slate-300 dark:border-slate-800 text-blue-600 focus:ring-blue-500"
                        />
                        Remember this session
                      </label>
                      <button
                        type="button"
                        onClick={() => setCurrentView('forgot-password')}
                        className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>

                    <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
                      Access Dashboard <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </form>

                  {/* Social SSO login separators */}
                  <div className="relative my-6 flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200 dark:border-slate-800" /></div>
                    <span className="relative px-3 bg-transparent text-[10px] uppercase font-bold text-slate-400 tracking-wider">Fast-track access</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      variant="outline"
                      className="bg-white/40 dark:bg-slate-900/40 text-xs text-slate-700 dark:text-slate-300"
                      onClick={() => {
                        setLoginEmail('sathwikperiketi@gmail.com');
                        showToast('SSO Handshake', 'Pre-populated registered account credentials.', 'success');
                      }}
                    >
                      Google Cloud
                    </Button>
                    <Button
                      variant="outline"
                      className="bg-white/40 dark:bg-slate-900/40 text-xs text-slate-700 dark:text-slate-300"
                      onClick={() => {
                        setLoginEmail('sathwikperiketi@gmail.com');
                        showToast('SSO Handshake', 'Pre-populated Microsoft Entra ID.', 'success');
                      }}
                    >
                      Microsoft 365
                    </Button>
                  </div>

                  <p className="text-center text-xs text-slate-500 dark:text-slate-400 pt-2">
                    New to Bharat ERP?{' '}
                    <button
                      onClick={() => setCurrentView('signup')}
                      className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                    >
                      Create an account
                    </button>
                  </p>
                </motion.div>
              )}

              {/* --- SIGNUP SCREEN --- */}
              {currentView === 'signup' && (
                <motion.div
                  key="signup"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  <div className="text-left space-y-1">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Register Business</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      Initialize your high-volume operational node.
                    </p>
                  </div>

                  <form onSubmit={handleSignupSubmit} className="space-y-4">
                    <Input
                      id="signup-name"
                      type="text"
                      label="Your Full Name"
                      placeholder="e.g. Arjun Sharma"
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      leftIcon={<UserCheck className="w-4 h-4" />}
                      required
                    />

                    <Input
                      id="signup-email"
                      type="email"
                      label="Business Email Address"
                      placeholder="e.g. arjun@corp.in"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      leftIcon={<Mail className="w-4 h-4" />}
                      required
                    />

                    <Input
                      id="signup-password"
                      type="password"
                      label="Strong Security Password"
                      placeholder="••••••••"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      leftIcon={<Lock className="w-4 h-4" />}
                      required
                    />

                    {/* Password Strength Meter */}
                    {signupPassword && (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex justify-between text-[10px] font-bold text-slate-400">
                          <span>Password Complexity</span>
                          <span className={strength === 3 ? 'text-emerald-500' : strength === 2 ? 'text-blue-500' : 'text-slate-400'}>
                            {strengthLabels[strength]}
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex gap-0.5">
                          {[0, 1, 2, 3].map((val) => (
                            <div
                              key={val}
                              className={`h-full flex-1 transition-colors ${
                                strength > val ? strengthColors[strength] : 'bg-transparent'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-1.5 text-left">
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Initial Primary Account Role
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setSignupRole('Owner')}
                          className={`cursor-pointer px-3 py-2 text-xs font-semibold rounded-lg border text-center transition-all ${
                            signupRole === 'Owner'
                              ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-500 text-blue-600 dark:text-blue-400'
                              : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                          }`}
                        >
                          Company Owner
                        </button>
                        <button
                          type="button"
                          onClick={() => setSignupRole('Admin')}
                          className={`cursor-pointer px-3 py-2 text-xs font-semibold rounded-lg border text-center transition-all ${
                            signupRole === 'Admin'
                              ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-500 text-blue-600 dark:text-blue-400'
                              : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                          }`}
                        >
                          Administrator
                        </button>
                      </div>
                    </div>

                    <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
                      Register Account <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </form>

                  <p className="text-center text-xs text-slate-500 dark:text-slate-400 pt-2">
                    Already registered?{' '}
                    <button
                      onClick={() => setCurrentView('login')}
                      className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                    >
                      Login here
                    </button>
                  </p>
                </motion.div>
              )}

              {/* --- OTP VERIFICATION SCREEN --- */}
              {currentView === 'otp' && (
                <motion.div
                  key="otp"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  <div className="text-left space-y-1">
                    <Badge variant="default">Email verification</Badge>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Verify Your Email</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      A 6-digit compliance key has been routed to {user?.email || 'your email'}.
                    </p>
                  </div>

                  <form onSubmit={handleOtpVerify} className="space-y-4">
                    <Input
                      id="otp-code"
                      type="text"
                      label="6-Digit Verification OTP"
                      placeholder="123456"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      leftIcon={<KeyRound className="w-4 h-4" />}
                      className="tracking-[0.5em] text-center font-mono text-base font-bold"
                      required
                    />

                    <div className="p-3.5 bg-blue-50/50 dark:bg-blue-900/10 rounded-xl border border-blue-100/50 dark:border-blue-900/20 text-xs text-blue-800 dark:text-blue-300 flex gap-2.5 items-start">
                      <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                      <span><strong>Testing Credentials:</strong> Enter <strong>123456</strong> to safely unlock the profile constructor framework.</span>
                    </div>

                    <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
                      Confirm Key & Proceed <Check className="ml-2 w-4 h-4" />
                    </Button>
                  </form>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Didn't receive it?</span>
                    <button
                      type="button"
                      onClick={() => showToast('OTP Resent', 'Code dispatched again to ' + user?.email, 'info')}
                      className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                    >
                      Resend Code
                    </button>
                  </div>
                </motion.div>
              )}

              {/* --- PROFILE SETUP SCREEN --- */}
              {currentView === 'profile-setup' && (
                <motion.div
                  key="profile-setup"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  <div className="text-left space-y-1">
                    <Badge variant="info">Step 2 of 3</Badge>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Complete Profile</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      Configure your local operating credentials and language.
                    </p>
                  </div>

                  <form onSubmit={handleProfileSetup} className="space-y-4">
                    <Input
                      id="profile-phone"
                      type="tel"
                      label="Contact Mobile Phone"
                      placeholder="e.g. +91 98765 43210"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      leftIcon={<Phone className="w-4 h-4" />}
                      required
                    />

                    <div className="space-y-1.5 text-left">
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Default UI Language Accent
                      </label>
                      <select
                        value={profileLanguage}
                        onChange={(e: any) => setProfileLanguage(e.target.value)}
                        className="block w-full h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium transition-all text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      >
                        <option value="en">English (India)</option>
                        <option value="hi">हिन्दी (Hindi)</option>
                        <option value="ta">தமிழ் (Tamil)</option>
                        <option value="te">తెలుగు (Telugu)</option>
                        <option value="mr">मराठी (Marathi)</option>
                        <option value="gu">ગુજરાતી (Gujarati)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5 text-left">
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Operation / Workspace Role Selection
                      </label>
                      <select
                        value={profileRole}
                        onChange={(e: any) => setProfileRole(e.target.value)}
                        className="block w-full h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium transition-all text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      >
                        <option value="Owner">Owner / CMD</option>
                        <option value="Admin">System Administrator</option>
                        <option value="Manager">Warehouse / General Manager</option>
                        <option value="Warehouse Staff">Warehouse Operations Executive</option>
                        <option value="Cashier">Cashier & POS Lead</option>
                        <option value="Salesperson">Field Sales Lead</option>
                        <option value="Procurement Manager">Procurement Lead</option>
                        <option value="HR">HR & Payroll Administrator</option>
                        <option value="Auditor">Compliance Auditor (Internal/External)</option>
                      </select>
                    </div>

                    <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
                      Save Credentials & Continue <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </form>
                </motion.div>
              )}

              {/* --- ORG SETUP SCREEN --- */}
              {currentView === 'org-setup' && (
                <motion.div
                  key="org-setup"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  <div className="text-left space-y-1">
                    <Badge variant="info">Step 3 of 3</Badge>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Business Settings</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      Initialize your GST Registered firm to activate compliance ledgers.
                    </p>
                  </div>

                  <form onSubmit={handleOrgSetup} className="space-y-4">
                    <Input
                      id="org-name"
                      type="text"
                      label="Registered Corporate / Business Name"
                      placeholder="e.g. Bharat Logistics Private Limited"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      leftIcon={<Building className="w-4 h-4" />}
                      required
                    />

                    <Input
                      id="org-gst"
                      type="text"
                      label="15-Digit GSTIN Number (Optional)"
                      placeholder="e.g. 27AAAAA1111A1Z1"
                      maxLength={15}
                      value={orgGst}
                      onChange={(e) => setOrgGst(e.target.value.toUpperCase())}
                      leftIcon={<ShieldCheck className="w-4 h-4" />}
                      helperText="Leave empty to use automatic GST Sandbox generation."
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5 text-left">
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                          Industry / Trade Type
                        </label>
                        <select
                          value={orgType}
                          onChange={(e) => setOrgType(e.target.value)}
                          className="block w-full h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium transition-all text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        >
                          <option>Manufacturing</option>
                          <option>Distribution</option>
                          <option>Retail Trade</option>
                          <option>Chemical Logistics</option>
                          <option>Pharma Supply</option>
                        </select>
                      </div>

                      <div className="space-y-1.5 text-left">
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                          Primary Operations State
                        </label>
                        <select
                          value={orgState}
                          onChange={(e) => setOrgState(e.target.value)}
                          className="block w-full h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium transition-all text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        >
                          <option>Maharashtra</option>
                          <option>Delhi NCR</option>
                          <option>Tamil Nadu</option>
                          <option>Karnataka</option>
                          <option>Gujarat</option>
                          <option>Telangana</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-left">
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                        ERP Operating License Tier
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {['Free Trial', 'Growth', 'Enterprise'].map((tier: any) => (
                          <button
                            key={tier}
                            type="button"
                            onClick={() => setOrgPlan(tier)}
                            className={`cursor-pointer py-2 text-[10px] font-bold rounded-lg border text-center transition-all ${
                              orgPlan === tier
                                ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-500 text-blue-600 dark:text-blue-400'
                                : 'border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-400 hover:bg-slate-50'
                            }`}
                          >
                            {tier}
                          </button>
                        ))}
                      </div>
                    </div>

                    <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
                      Complete System Setup <CheckCircle2 className="ml-2 w-4 h-4" />
                    </Button>
                  </form>
                </motion.div>
              )}

              {/* --- FORGOT PASSWORD SCREEN --- */}
              {currentView === 'forgot-password' && (
                <motion.div
                  key="forgot"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  <div className="text-left space-y-1">
                    <Badge variant="warning">Identity verification</Badge>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Recover Password</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      Input your business email to route safe recovery links.
                    </p>
                  </div>

                  <form onSubmit={handleForgotPassword} className="space-y-4">
                    <Input
                      id="forgot-email"
                      type="email"
                      label="Corporate Email"
                      placeholder="e.g. owner@corp.co.in"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      leftIcon={<Mail className="w-4 h-4" />}
                      required
                    />

                    <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
                      Send Recovery Instructions <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </form>

                  <p className="text-center text-xs">
                    Remember credentials?{' '}
                    <button
                      onClick={() => setCurrentView('login')}
                      className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                    >
                      Login here
                    </button>
                  </p>
                </motion.div>
              )}

            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
