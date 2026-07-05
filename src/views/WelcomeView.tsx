import React from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent } from '../components/ui/Card';
import { CheckCircle, ArrowRight, ShieldCheck, Database, Sliders, Play, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

export const WelcomeView: React.FC = () => {
  const { user, organization, setCurrentView, addAuditLog } = useApp();

  const handleStart = () => {
    addAuditLog('Onboarding Completed', 'Completed structural ERP workspace setup.', 'low');
    setCurrentView('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden transition-colors">
      {/* Background Gradients */}
      <div className="absolute top-1/4 left-1/3 w-[30rem] h-[30rem] bg-blue-500/10 dark:bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-[30rem] h-[30rem] bg-purple-500/10 dark:bg-purple-600/5 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="w-full max-w-2xl relative z-10"
      >
        <Card variant="glass" className="border border-white/60 dark:border-slate-900 shadow-2xl p-8 text-center space-y-6">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Sparkles className="w-8 h-8 animate-pulse" />
            </div>
          </div>

          <div className="space-y-2">
            <Badge variant="success">Setup Phase 1 Initialized</Badge>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Welcome, {user?.fullName}!
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Your commercial ERP workspace for <strong>{organization?.name || 'Bharat Corp'}</strong> is safely configured and compliance validated.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left max-w-lg mx-auto pt-4">
            <div className="bg-white/55 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-100 dark:border-slate-900 flex gap-3 items-start">
              <Database className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">Secure Ledger</h4>
                <p className="text-[10px] text-slate-400 mt-1 leading-normal">Data isolated and cryptographically mapped.</p>
              </div>
            </div>

            <div className="bg-white/55 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-100 dark:border-slate-900 flex gap-3 items-start">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">GST Sandboxed</h4>
                <p className="text-[10px] text-slate-400 mt-1 leading-normal">Interactive tax filing and compliance matching.</p>
              </div>
            </div>

            <div className="bg-white/55 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-100 dark:border-slate-900 flex gap-3 items-start">
              <Sliders className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">RBAC Active</h4>
                <p className="text-[10px] text-slate-400 mt-1 leading-normal">Enterprise roles mapped for operational security.</p>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 dark:border-slate-900 flex flex-col sm:flex-row gap-3 justify-center">
            <Button variant="primary" size="lg" className="px-8 font-semibold text-sm" onClick={handleStart}>
              Launch ERP Workspace <ArrowRight className="ml-2 w-4.5 h-4.5" />
            </Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};
