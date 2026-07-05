import React, { useState, useMemo } from 'react';
import { useHrAsset, ApprovalItem, VendorQuote, AIIntelligenceItem } from '../../context/HrAssetContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useToast } from '../ui/Toast';
import { 
  ClipboardCheck, Scale, Sparkles, Check, X, ShieldAlert, 
  TrendingUp, ArrowRight, DollarSign, Award, Clock, MessageSquare 
} from 'lucide-react';
import { motion } from 'motion/react';

export const ProcurementApprovals: React.FC = () => {
  const { 
    approvals, 
    quotes, 
    aiInsights, 
    approveItem, 
    rejectItem, 
    acceptQuote, 
    rejectQuote, 
    approveInsight, 
    rejectInsight, 
    scheduleInsight,
    modifyApprovalItem,
    escalateApprovalItem
  } = useHrAsset();
  
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'approvals' | 'comparisons' | 'ai'>('approvals');

  // Approval filter
  const [appTypeFilter, setAppTypeFilter] = useState('All');
  const [selectedApproval, setSelectedApproval] = useState<ApprovalItem | null>(null);

  // Comments for Approval
  const [appComment, setAppComment] = useState('');

  const filteredApprovals = useMemo(() => {
    return approvals.filter(a => {
      const matchesType = appTypeFilter === 'All' || a.type === appTypeFilter;
      return matchesType;
    });
  }, [approvals, appTypeFilter]);

  const getApprovalBadge = (status: ApprovalItem['status']) => {
    switch (status) {
      case 'Approved':
        return <Badge variant="success">Approved</Badge>;
      case 'Rejected':
        return <Badge variant="error">Rejected</Badge>;
      default:
        return <Badge variant="warning">Pending Inbox</Badge>;
    }
  };

  const getInsightIconColor = (module: AIIntelligenceItem['module']) => {
    switch (module) {
      case 'HR':
        return 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900/40';
      case 'Asset':
        return 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900/40';
      default:
        return 'bg-indigo-50 text-indigo-600 border-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900/40';
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Top Banner and Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">Workflow Automation, Approvals & Quotations</h2>
          <p className="text-xs text-slate-400">Centrally authorize materials procurement, leave requests, asset issues, and explore AI predictive optimizations</p>
        </div>

        <div className="flex gap-2 bg-slate-100 dark:bg-slate-900 p-1 rounded-md self-start md:self-auto">
          <button 
            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-colors ${activeTab === 'approvals' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}
            onClick={() => setActiveTab('approvals')}
          >
            Approval Center ({approvals.filter(a => a.status === 'Pending').length})
          </button>
          <button 
            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-colors ${activeTab === 'comparisons' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}
            onClick={() => setActiveTab('comparisons')}
          >
            Quotation Comparison Matrix
          </button>
          <button 
            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-colors ${activeTab === 'ai' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}
            onClick={() => setActiveTab('ai')}
          >
            AI Predictive Advisor ({aiInsights.filter(i => i.status === 'Pending').length})
          </button>
        </div>
      </div>

      {activeTab === 'approvals' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Approvals Inbox list */}
          <div className="lg:col-span-2 space-y-4">
            {/* Filter */}
            <Card variant="glass" className="p-4 flex items-center gap-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Filter Inbox:</span>
              <select 
                className="px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                value={appTypeFilter}
                onChange={(e) => setAppTypeFilter(e.target.value)}
              >
                <option value="All">All Types</option>
                <option value="Purchase Order">Purchase Orders</option>
                <option value="Leave Request">Leave Requests</option>
                <option value="Stock Adjustment">Stock Adjustments</option>
                <option value="Asset Assignment">Asset Assignments</option>
                <option value="Expense Claim">Expense Claims</option>
                <option value="Vendor Approval">Vendor Approvals</option>
              </select>
            </Card>

            {/* Approval Register */}
            <Card variant="default" className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-900">
                      <th className="px-6 py-3">Approval Type</th>
                      <th className="px-6 py-3">Request Summary</th>
                      <th className="px-6 py-3">Submitted By</th>
                      <th className="px-6 py-3 text-right">Value (INR)</th>
                      <th className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-900 text-xs">
                    {filteredApprovals.map((app) => (
                      <tr 
                        key={app.id} 
                        className={`hover:bg-slate-50/50 dark:hover:bg-slate-900/10 cursor-pointer transition-colors ${selectedApproval?.id === app.id ? 'bg-blue-50/25 dark:bg-blue-900/5' : ''}`}
                        onClick={() => {
                          setSelectedApproval(app);
                          setAppComment(app.comment || '');
                        }}
                      >
                        <td className="px-6 py-3.5">
                          <span className="font-bold text-slate-800 dark:text-white block">{app.type}</span>
                          <span className="font-mono text-[9px] text-slate-400 block">{app.id}</span>
                        </td>
                        <td className="px-6 py-3.5 font-medium text-slate-700 dark:text-slate-350">{app.title}</td>
                        <td className="px-6 py-3.5">
                          <span className="font-bold block">{app.requester.split('(')[0]}</span>
                          <span className="text-[9px] text-slate-400 block">{app.date}</span>
                        </td>
                        <td className="px-6 py-3.5 text-right font-mono font-bold">
                          {app.amount ? `₹${app.amount.toLocaleString()}` : '---'}
                        </td>
                        <td className="px-6 py-3.5">{getApprovalBadge(app.status)}</td>
                      </tr>
                    ))}
                    {filteredApprovals.length === 0 && (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-400 text-xs italic">All clear! No pending approvals in this segment.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          {/* Right Side: Approval Workspace */}
          <div className="space-y-6">
            {selectedApproval ? (
              <Card variant="default">
                <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-slate-400">{selectedApproval.id}</span>
                    {getApprovalBadge(selectedApproval.status)}
                  </div>
                  <CardTitle className="text-base font-black text-slate-800 dark:text-white mt-1.5">{selectedApproval.title}</CardTitle>
                  <CardDescription className="text-xs pt-1">Requested by: <span className="font-bold">{selectedApproval.requester}</span></CardDescription>
                </CardHeader>

                <CardContent className="pt-4 space-y-5 text-xs">
                  {/* Summary Scope */}
                  <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Scope details & notes</span>
                    <p className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed mt-1">{selectedApproval.details}</p>
                    
                    {selectedApproval.amount && (
                      <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
                        <span className="text-slate-400">Total Purchase Value:</span>
                        <span className="font-mono font-black text-slate-900 dark:text-white text-sm">₹{selectedApproval.amount.toLocaleString()}</span>
                      </div>
                    )}
                  </div>

                  {/* Comment inputs */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300 block">Manager Audit Notation (Optional)</label>
                    <textarea 
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800"
                      rows={2}
                      placeholder="Append reasons, compliance audits, or cost queries..."
                      value={appComment}
                      onChange={(e) => setAppComment(e.target.value)}
                    />
                  </div>

                  {/* Operational Action Controls */}
                  {selectedApproval.status === 'Pending' ? (
                    <div className="space-y-2 pt-2">
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          className="flex-1 text-xs border-rose-500/20 text-rose-600 hover:bg-rose-50" 
                          onClick={() => {
                            rejectItem(selectedApproval.id, appComment);
                            setSelectedApproval(prev => prev ? { ...prev, status: 'Rejected', comment: appComment } : null);
                          }}
                        >
                          <X className="w-3.5 h-3.5 mr-1" />
                          Decline Request
                        </Button>
                        <Button 
                          variant="primary" 
                          className="flex-1 text-xs" 
                          onClick={() => {
                            approveItem(selectedApproval.id, appComment);
                            setSelectedApproval(prev => prev ? { ...prev, status: 'Approved', comment: appComment } : null);
                          }}
                        >
                          <Check className="w-3.5 h-3.5 mr-1" />
                          Approve Request
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <Button variant="outline" size="xs" className="text-[10px]" onClick={() => {
                          modifyApprovalItem(selectedApproval.id, selectedApproval.details + ' [Value renegotiated by auditor]', selectedApproval.amount ? selectedApproval.amount * 0.95 : undefined);
                          showToast('Renegotiated', 'Applying 5% cost correction matching regional vendor caps.', 'info');
                        }}>
                          Modify Values
                        </Button>
                        <Button variant="outline" size="xs" className="text-[10px] border-amber-500/20 text-amber-600" onClick={() => {
                          escalateApprovalItem(selectedApproval.id);
                        }}>
                          Escalate to C-Suite
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded border text-center text-slate-400">
                      This request has been resolved. Audit trails locked.
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card variant="default" className="p-8 text-center text-slate-400 text-xs">
                Select an inbox request from the ledger register to check detail briefs, write audit notes, or commit authorization approvals.
              </Card>
            )}
          </div>
        </div>
      )}

      {activeTab === 'comparisons' && (
        <div className="space-y-6">
          <Card variant="default" className="overflow-hidden">
            <CardHeader>
              <CardTitle className="text-sm">Vendor Quotation Comparison Matrix</CardTitle>
              <CardDescription>Side-by-side bids comparison for "Maggi 2-Min Noodles Batch 001" procurement cycle</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-900">
                      <th className="px-6 py-3">Vendor bidding Name</th>
                      <th className="px-6 py-3">Rate Quoted</th>
                      <th className="px-6 py-3">Lead Time (Delivery)</th>
                      <th className="px-6 py-3">Warranty Period</th>
                      <th className="px-6 py-3">Vendor Compliance Rating</th>
                      <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-900 text-xs">
                    {quotes.map((q) => (
                      <tr key={q.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                        <td className="px-6 py-3.5 font-bold text-slate-800 dark:text-white">
                          <div>
                            {q.vendorName}
                            <span className="text-[9px] text-slate-400 font-mono block font-normal">{q.id}</span>
                          </div>
                        </td>
                        <td className="px-6 py-3.5 font-mono font-bold text-slate-900 dark:text-white">₹{q.priceQuoted} <span className="text-[9px] text-slate-400 font-normal">/ Unit</span></td>
                        <td className="px-6 py-3.5 font-bold text-slate-700 dark:text-slate-300">{q.deliveryDays} business days</td>
                        <td className="px-6 py-3.5 font-medium text-slate-600 dark:text-slate-350">{q.warrantyMonths} Months cover</td>
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-1">
                            <span className="font-bold text-blue-600 dark:text-blue-400">{q.rating}</span>
                            <span className="text-slate-300">/ 5.0</span>
                          </div>
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          {q.status === 'Pending' ? (
                            <div className="flex justify-end gap-1.5">
                              <Button variant="outline" size="xs" onClick={() => rejectQuote(q.id)}>Decline</Button>
                              <Button variant="primary" size="xs" onClick={() => acceptQuote(q.id)}>Accept & Issue PO</Button>
                            </div>
                          ) : (
                            <Badge variant={q.status === 'Accepted' ? 'success' : 'neutral'}>{q.status}</Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'ai' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {aiInsights.map((insight) => (
            <Card variant="default" key={insight.id} className="relative overflow-hidden flex flex-col justify-between">
              <div className="p-4 space-y-3 flex-1 text-xs">
                <div className="flex justify-between items-center">
                  <Badge variant="outline" className={`border ${getInsightIconColor(insight.module)}`}>
                    AI {insight.module} Intelligence
                  </Badge>
                  <span className="font-mono text-[10px] text-slate-400">{insight.id}</span>
                </div>

                <h3 className="text-sm font-black text-slate-900 dark:text-white leading-tight">{insight.title}</h3>
                <p className="text-slate-500 leading-relaxed">{insight.description}</p>

                <div className="bg-blue-50/50 dark:bg-blue-950/20 p-2.5 rounded border border-blue-100/40 dark:border-blue-900/20 space-y-1">
                  <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block">Recommended Correction</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300 block">{insight.recommendation}</span>
                </div>

                <div className="flex justify-between items-center pt-2 text-[11px] font-bold">
                  <span className="text-slate-400">Value Impact:</span>
                  <span className="text-emerald-600">{insight.expectedIncrease} Efficiency</span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-900 flex gap-2">
                {insight.status === 'Pending' ? (
                  <>
                    <Button variant="outline" size="xs" className="flex-1" onClick={() => rejectInsight(insight.id)}>
                      Dismiss
                    </Button>
                    <Button variant="outline" size="xs" className="flex-1" onClick={() => scheduleInsight(insight.id)}>
                      Defer / Schedule
                    </Button>
                    <Button variant="primary" size="xs" className="flex-1" onClick={() => approveInsight(insight.id)}>
                      Execute Advice
                    </Button>
                  </>
                ) : (
                  <div className="w-full text-center py-1 bg-slate-100 dark:bg-slate-850 rounded text-slate-400 font-bold text-[10px]">
                    Recommendation Status: {insight.status}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

    </div>
  );
};
