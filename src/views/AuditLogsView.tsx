import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';
import { Activity, ShieldCheck, Sparkles, Filter, Calendar, Search, ArrowUpDown, ChevronDown } from 'lucide-react';

export const AuditLogsView: React.FC = () => {
  const { auditLogs, addAuditLog } = useApp();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);

  // Handle Mock Custom Audit Log Insertion to make page interactive
  const handleSimulateComplianceCheck = () => {
    addAuditLog(
      'System Audit Verified',
      'System compliance audits ran successfully. GST-2B alignment matches the invoice cache perfectly.',
      'low'
    );
    showToast('Compliance Audit Logged', 'A new compliance trace has been appended.', 'success');
  };

  const filteredLogs = auditLogs.filter((log) => {
    const matchesSearch =
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.userName.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSeverity = severityFilter === 'all' || log.severity === severityFilter;

    return matchesSearch && matchesSeverity;
  });

  return (
    <div className="space-y-6 text-left">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div className="space-y-1">
          <Badge variant="default" className="bg-purple-50 dark:bg-purple-900/10 text-purple-700 dark:text-purple-300">
            Audit Trail Console
          </Badge>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            System Compliance & Audit Logs
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Review immutable corporate transaction logs, compliance checkpoints, and AI audited insights.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={handleSimulateComplianceCheck} className="bg-white/40 backdrop-blur-md">
          Simulate System Compliance Check
        </Button>
      </header>

      {/* SEARCH AND FILTER BAR */}
      <Card variant="glass" className="p-4 border border-slate-150 dark:border-slate-900 shadow-xs">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute inset-y-0 left-3 my-auto w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search logs by action, details or operator..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:ring-1 focus:ring-blue-500 outline-none h-10"
            />
          </div>

          <div className="flex items-center gap-2 self-stretch sm:self-auto">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mr-2">Severity:</span>
            {['all', 'high', 'medium', 'low'].map((sev) => (
              <button
                key={sev}
                onClick={() => setSeverityFilter(sev as any)}
                className={`cursor-pointer px-3 h-8 text-[10px] font-bold rounded-lg border uppercase tracking-wider transition-all ${
                  severityFilter === sev
                    ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                    : 'border-slate-200 dark:border-slate-850 text-slate-650 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900/60'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

        </div>
      </Card>

      {/* AUDIT LOG LIST & DETAILED PREVIEW EXPAND */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Logs Table column */}
        <div className="lg:col-span-8">
          <Card variant="default">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-sans">
                <thead className="bg-slate-55/60 dark:bg-slate-900 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100 dark:border-slate-900">
                  <tr>
                    <th className="px-6 py-4">Trace Timestamp</th>
                    <th className="px-6 py-4">Action Event</th>
                    <th className="px-6 py-4">Operator</th>
                    <th className="px-6 py-4">Severity</th>
                    <th className="px-6 py-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-900 font-medium">
                  {filteredLogs.length > 0 ? (
                    filteredLogs.map((log) => (
                      <tr
                        key={log.id}
                        onClick={() => setSelectedLogId(selectedLogId === log.id ? null : log.id)}
                        className={`hover:bg-slate-55/35 dark:hover:bg-slate-900/10 transition-colors cursor-pointer ${
                          selectedLogId === log.id ? 'bg-blue-50/40 dark:bg-blue-950/10' : ''
                        }`}
                      >
                        <td className="px-6 py-4 text-slate-400 font-mono">
                          {new Date(log.timestamp).toLocaleString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          {log.isAIAudited && <Sparkles className="w-3.5 h-3.5 text-blue-500 shrink-0" />}
                          {log.action}
                        </td>
                        <td className="px-6 py-4 text-slate-700 dark:text-slate-350">{log.userName}</td>
                        <td className="px-6 py-4">
                          <Badge variant={log.severity === 'high' ? 'destructive' : log.severity === 'medium' ? 'warning' : 'secondary'}>
                            {log.severity}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-right text-blue-600 dark:text-blue-400 font-bold hover:underline">
                          {selectedLogId === log.id ? 'Minimize' : 'Inspect'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-400 font-sans text-xs">
                        No compliance audit traces matched search filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Detailed audit metadata inspector panel */}
        <div className="lg:col-span-4">
          <Card variant="default" className="h-full">
            <CardHeader className="border-b border-slate-100 dark:border-slate-900">
              <CardTitle>Trace Inspector</CardTitle>
              <CardDescription>Select any trace entry log to parse metadata headers.</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              {selectedLogId ? (
                (() => {
                  const log = auditLogs.find((l) => l.id === selectedLogId);
                  if (!log) return null;
                  return (
                    <div className="space-y-4 text-xs font-sans text-left">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Trace Identification Key</span>
                        <p className="font-mono font-bold text-slate-800 dark:text-white bg-slate-50 dark:bg-slate-900 p-2 rounded-lg border border-slate-100 dark:border-slate-800/80 break-all">
                          {log.id}
                        </p>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Action Decrypted details</span>
                        <h4 className="font-bold text-slate-900 dark:text-white leading-snug">{log.action}</h4>
                        <p className="text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{log.details}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-900 text-[11px]">
                        <div>
                          <span className="text-slate-400">Auditor Status</span>
                          <p className="font-bold text-slate-800 dark:text-white mt-0.5">Compliant</p>
                        </div>
                        <div>
                          <span className="text-slate-400">Severity Metric</span>
                          <p className="font-bold uppercase text-slate-800 dark:text-white mt-0.5">{log.severity}</p>
                        </div>
                      </div>

                      {log.isAIAudited && (
                        <div className="p-4 bg-slate-950 text-white rounded-xl border border-slate-800 space-y-2 relative overflow-hidden">
                          <div className="absolute bottom-[-15px] right-[-15px] w-20 h-20 bg-blue-500/15 rounded-full blur-xl pointer-events-none" />
                          <div className="flex items-center gap-1.5 text-blue-400">
                            <Sparkles className="w-4 h-4 animate-pulse" />
                            <span className="font-bold text-[10px] uppercase tracking-wider">Continuous AI Audit</span>
                          </div>
                          <p className="text-slate-350 text-[10px] leading-relaxed">
                            {log.aiAnalysis || 'Trace checked and confirmed compliant with standard enterprise operational integrity protocols.'}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : (
                <div className="py-20 text-center text-slate-400 text-xs font-sans">
                  Click on an audit trace row to launch the deep header metadata inspector.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>

    </div>
  );
};
