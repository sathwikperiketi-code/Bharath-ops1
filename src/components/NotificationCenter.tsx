import React from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, Archive, Trash2, Bell, AlertTriangle, AlertCircle, Info, ShieldAlert } from 'lucide-react';

export const NotificationCenter: React.FC = () => {
  const {
    notifications,
    isNotificationsOpen,
    setIsNotificationsOpen,
    markNotificationAsRead,
    archiveNotification,
    deleteNotification,
  } = useApp();

  const activeNotifs = notifications.filter((n) => !n.archived);
  const unreadCount = activeNotifs.filter((n) => !n.read).length;

  const priorityIcons = {
    high: <AlertCircle className="w-4 h-4 text-rose-500" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-500" />,
    info: <Info className="w-4 h-4 text-blue-500" />,
  };

  return (
    <AnimatePresence>
      {isNotificationsOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsNotificationsOpen(false)}
            className="fixed inset-0 bg-slate-950/20 backdrop-blur-xs"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-full max-w-md h-full bg-white/90 dark:bg-slate-950/95 backdrop-blur-xl border-l border-slate-200/60 dark:border-slate-900 shadow-2xl relative z-10 flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-900 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-semibold font-sans text-slate-900 dark:text-white">
                  Operational Notifications
                </h3>
                {unreadCount > 0 && (
                  <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {unreadCount} New
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={() => markNotificationAsRead('all')}
                    title="Mark all as read"
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 rounded-lg cursor-pointer transition-colors"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setIsNotificationsOpen(false)}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 rounded-lg cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Notifications List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {activeNotifs.length > 0 ? (
                activeNotifs.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-4 rounded-xl border transition-all relative overflow-hidden ${
                      notif.read
                        ? 'bg-slate-50/55 dark:bg-slate-900/20 border-slate-100 dark:border-slate-900'
                        : 'bg-white dark:bg-slate-900/60 border-blue-100 dark:border-blue-900/30 shadow-xs'
                    }`}
                  >
                    {/* Unread Accent Dot */}
                    {!notif.read && (
                      <div className="absolute top-4 right-4 w-2 h-2 bg-blue-600 rounded-full" />
                    )}

                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">
                        {priorityIcons[notif.priority] || <Bell className="w-4 h-4 text-slate-400" />}
                      </div>
                      <div className="flex-1 min-w-0 pr-6 text-left">
                        <h4 className={`text-xs font-semibold font-sans text-slate-900 dark:text-white ${!notif.read ? 'text-blue-600 dark:text-blue-400' : ''}`}>
                          {notif.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                          {notif.message}
                        </p>
                        <span className="text-[10px] text-slate-400 mt-2 block font-medium">
                          {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>

                    {/* Actions footer */}
                    <div className="mt-3 pt-2.5 border-t border-slate-100/50 dark:border-slate-800/40 flex justify-end gap-1">
                      {!notif.read && (
                        <button
                          onClick={() => markNotificationAsRead(notif.id)}
                          className="px-2 py-1 text-[10px] font-semibold text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20 rounded-md cursor-pointer transition-colors"
                        >
                          Mark Read
                        </button>
                      )}
                      <button
                        onClick={() => archiveNotification(notif.id)}
                        className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md cursor-pointer transition-colors"
                        title="Archive"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteNotification(notif.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded-md cursor-pointer transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-48 flex flex-col items-center justify-center text-slate-400 gap-2 font-sans text-xs">
                  <ShieldAlert className="w-8 h-8 text-slate-300" />
                  No active operational notifications
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
