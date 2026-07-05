import React, { useState, useEffect, useRef } from 'react';
import { useApp, ViewType } from '../context/AppContext';
import { useTheme } from '../providers/ThemeProvider';
import { Search, Sparkles, Settings, User, FileText, Activity, LogOut, Sun, Moon, Bell, CheckSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const CommandPalette: React.FC = () => {
  const { isCommandPaletteOpen, setIsCommandPaletteOpen, setCurrentView, logout, addAuditLog } = useApp();
  const { theme, setTheme } = useTheme();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(!isCommandPaletteOpen);
      }
      if (e.key === 'Escape' && isCommandPaletteOpen) {
        setIsCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen]);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery('');
    }
  }, [isCommandPaletteOpen]);

  const items = [
    { icon: <Sparkles className="w-4 h-4 text-purple-500" />, label: 'AI Business Intelligence insights', action: () => { setCurrentView('dashboard'); addAuditLog('AI Insight Checked', 'Inspected dynamic AI recommendations', 'low'); } },
    { icon: <User className="w-4 h-4 text-blue-500" />, label: 'My User Profile', action: () => setCurrentView('profile') },
    { icon: <Settings className="w-4 h-4 text-slate-500" />, label: 'Platform Settings & Config', action: () => setCurrentView('settings') },
    { icon: <Activity className="w-4 h-4 text-emerald-500" />, label: 'System Compliance & Audit Logs', action: () => setCurrentView('audit-logs') },
    { icon: <Sun className="w-4 h-4 text-amber-500" />, label: 'Switch theme to Light Mode', action: () => setTheme('light') },
    { icon: <Moon className="w-4 h-4 text-purple-500" />, label: 'Switch theme to Dark Mode', action: () => setTheme('dark') },
    { icon: <LogOut className="w-4 h-4 text-rose-500" />, label: 'Sign Out / Logout Securely', action: () => logout() },
  ];

  const filtered = items.filter(item => item.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <AnimatePresence>
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/30 backdrop-blur-xs"
            onClick={() => setIsCommandPaletteOpen(false)}
          />
          
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="w-full max-w-xl bg-white/80 dark:bg-slate-950/90 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800 rounded-2xl shadow-2xl relative z-10 overflow-hidden"
          >
            <div className="p-4 border-b border-slate-150 dark:border-slate-800/60 flex items-center gap-3">
              <Search className="w-5 h-5 text-slate-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or search sections... (e.g. settings)"
                className="w-full bg-transparent border-0 outline-none text-slate-900 dark:text-white text-sm placeholder-slate-400"
              />
            </div>

            <div className="max-h-72 overflow-y-auto p-2">
              {filtered.length > 0 ? (
                <div className="space-y-1">
                  <div className="text-[10px] uppercase font-bold text-slate-400 px-3 py-1.5 tracking-wider">
                    Quick Commands
                  </div>
                  {filtered.map((item, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        item.action();
                        setIsCommandPaletteOpen(false);
                      }}
                      className="cursor-pointer w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs hover:bg-blue-50 dark:hover:bg-blue-950/20 text-slate-750 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-300 transition-all"
                    >
                      {item.icon}
                      <span className="font-sans font-medium">{item.label}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-slate-400 font-sans">
                  No commands or sections matched your query
                </div>
              )}
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/40 px-4 py-2 border-t border-slate-150 dark:border-slate-800/50 flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>Use ↑↓ to navigate, Enter to select</span>
              <span>ESC to close</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
