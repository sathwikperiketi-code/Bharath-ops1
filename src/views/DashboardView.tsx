import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';
import {
  Sparkles,
  TrendingUp,
  Boxes,
  FileText,
  Users2,
  DollarSign,
  Briefcase,
  AlertTriangle,
  RotateCcw,
  Zap,
  ArrowRight,
  Calculator,
  HardDrive,
  UserCheck,
  Percent,
} from 'lucide-react';
import { motion } from 'motion/react';

export const DashboardView: React.FC = () => {
  const { user, organization, addAuditLog, markNotificationAsRead } = useApp();
  const { showToast } = useToast();

  const [simulatedRole, setSimulatedRole] = useState<string>(user?.role || 'Owner');
  const [aiInsights, setAiInsights] = useState<any[]>([]);
  const [aiSource, setAiSource] = useState('Fetching Continuous AI Ledger audits...');
  const [loadingInsights, setLoadingInsights] = useState(false);

  // Simulated operational state
  const [totalRevenue, setTotalRevenue] = useState(428400);
  const [activeShipments, setActiveShipments] = useState(42);
  const [discrepancies, setDiscrepancies] = useState(0);

  // Fetch AI business insights from Express backend API
  const fetchAiInsights = async () => {
    setLoadingInsights(true);
    try {
      const response = await fetch('/api/ai/insights');
      if (response.ok) {
        const data = await response.json();
        setAiInsights(data.insights || []);
        setAiSource(data.source || 'Local Analytics');
      }
    } catch (err) {
      console.warn(err);
    }
    setLoadingInsights(false);
  };

  useEffect(() => {
    fetchAiInsights();
  }, []);

  const handleCreateDiscrepancy = () => {
    setDiscrepancies((prev) => prev + 1);
    addAuditLog(
      'Operational Alert Raised',
      'Inventory count discrepancy registered for Sector 4, Mumbai Warehouse.',
      'high'
    );
    showToast('Discrepancy Raised', 'Operational warning dispatched to audit logs.', 'warning');
  };

  const handleResolveDiscrepancies = () => {
    if (discrepancies === 0) {
      showToast('Status Green', 'No active discrepancy requires manual clearance.', 'info');
      return;
    }
    setDiscrepancies(0);
    addAuditLog('Discrepancy Cleared', 'Sector 4 inventory discrepancy resolved after physical stock recount.', 'low');
    showToast('Resolved Successfully', 'discrepancy safely cleared.', 'success');
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Top Banner & Personal greetings */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div className="space-y-1">
          <Badge variant="default" className="bg-blue-50 dark:bg-blue-900/10 text-blue-700 dark:text-blue-300">
            Role-Based Compliance Console
          </Badge>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Namaste, {user?.fullName || 'Arjun Sharma'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Operational status is normal for <strong>{organization?.name || 'Bharat Corp'}</strong>.
          </p>
        </div>

        {/* Real-time RBAC Switcher Playground for Demo/Staff review */}
        <div className="bg-white dark:bg-slate-950 p-2 border border-slate-150 dark:border-slate-900 rounded-xl flex items-center gap-2 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-2">
            Demo RBAC Scope:
          </span>
          <select
            value={simulatedRole}
            onChange={(e) => {
              setSimulatedRole(e.target.value);
              addAuditLog('RBAC View Switched', `Switched workspace perspective to simulated ${e.target.value} role.`, 'medium');
              showToast('RBAC Swapped', `Simulated workspace viewpoint updated to ${e.target.value}`, 'success');
            }}
            className="h-8 px-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-100 outline-none"
          >
            <option value="Owner">Owner (All Views)</option>
            <option value="Warehouse Staff">Warehouse Staff</option>
            <option value="Procurement Manager">Procurement Manager</option>
            <option value="Auditor">Compliance Auditor</option>
          </select>
        </div>
      </header>

      {/* --- STATS GRID (Context Sensitive) --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Revenue card */}
        <Card variant="glass">
          <CardContent className="p-5 space-y-2">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-wider">Gross Revenue (FY26)</span>
              <DollarSign className="w-4 h-4 text-blue-500" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
              ₹{totalRevenue.toLocaleString('en-IN')}
            </h3>
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+12.5% vs Q1</span>
            </div>
          </CardContent>
        </Card>

        {/* GST Balance Card */}
        <Card variant="glass">
          <CardContent className="p-5 space-y-2">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-wider">Active GST Liability</span>
              <Percent className="w-4 h-4 text-purple-500" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">₹18,250</h3>
            <span className="text-[10px] font-bold text-amber-500 bg-amber-50 dark:bg-amber-900/15 border border-amber-100/50 dark:border-amber-900/30 px-2 py-0.5 rounded-md">
              Filing due in 4 days
            </span>
          </CardContent>
        </Card>

        {/* Shipments Card */}
        <Card variant="glass">
          <CardContent className="p-5 space-y-2">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-wider">Active Shipments</span>
              <Boxes className="w-4 h-4 text-emerald-500" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">{activeShipments} Orders</h3>
            <p className="text-[10px] text-slate-400 leading-normal font-medium">
              34 verified via digital e-Way Bills.
            </p>
          </CardContent>
        </Card>

        {/* Discrepancies Card */}
        <Card variant="glass" className={discrepancies > 0 ? 'border-l-4 border-l-rose-500' : ''}>
          <CardContent className="p-5 space-y-2">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-wider">Operational Discrepancies</span>
              <AlertTriangle className={discrepancies > 0 ? 'w-4 h-4 text-rose-500 animate-bounce' : 'w-4 h-4 text-slate-400'} />
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">{discrepancies} Discovered</h3>
            <div className="flex gap-2">
              <button
                onClick={handleCreateDiscrepancy}
                className="text-[9px] font-bold text-rose-500 hover:underline cursor-pointer"
              >
                Mock Spike
              </button>
              {discrepancies > 0 && (
                <button
                  onClick={handleResolveDiscrepancies}
                  className="text-[9px] font-bold text-emerald-600 hover:underline cursor-pointer"
                >
                  Resolve All
                </button>
              )}
            </div>
          </CardContent>
        </Card>

      </div>

      {/* --- CONTENT WORKSPACE GRID --- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left main pane (Role specific console) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* OWNER PERCEPTIVE */}
          {(simulatedRole === 'Owner' || simulatedRole === 'Auditor') && (
            <Card variant="default">
              <CardHeader className="flex justify-between items-center">
                <div>
                  <CardTitle>Continuous Compliance Invoice Ledger</CardTitle>
                  <CardDescription>
                    Real-time transactional log mapped to sandbox GST portals.
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setTotalRevenue((prev) => prev + 82000);
                    setActiveShipments((prev) => prev + 1);
                    addAuditLog(
                      'Invoice Dispatched',
                      'Dispatched commercial invoice #INV-2026-085 (Gross Value: ₹82,000) for Mahindra Logistics.',
                      'low'
                    );
                    showToast('Invoice Processed', 'Revenue updated. Transaction logged to auditor desk.', 'success');
                  }}
                >
                  Raise Sandbox Invoice (+₹82,000)
                </Button>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-55/60 dark:bg-slate-900 text-[10px] uppercase font-bold text-slate-400">
                    <tr>
                      <th className="px-6 py-3 border-b border-slate-100 dark:border-slate-900">Transaction ID</th>
                      <th className="px-6 py-3 border-b border-slate-100 dark:border-slate-900">Partner</th>
                      <th className="px-6 py-3 border-b border-slate-100 dark:border-slate-900">Status</th>
                      <th className="px-6 py-3 border-b border-slate-100 dark:border-slate-900">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-900 text-xs">
                    {[
                      { id: '#INV-2026-012', partner: 'Mahindra Logistics Ltd', status: 'PAID', amount: '₹82,000', color: 'success' },
                      { id: '#INV-2026-011', partner: 'TATA Consumer Products', status: 'PENDING', amount: '₹1,45,000', color: 'warning' },
                      { id: '#INV-2026-010', partner: 'Reliance Retail Trade', status: 'PARTIAL', amount: '₹34,500', color: 'info' },
                      { id: '#INV-2026-009', partner: 'Zomato Foods Ltd', status: 'PAID', amount: '₹12,400', color: 'success' },
                    ].map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                        <td className="px-6 py-4 font-mono font-bold text-slate-500">{row.id}</td>
                        <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-100">{row.partner}</td>
                        <td className="px-6 py-4">
                          <Badge variant={row.color as any}>{row.status}</Badge>
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{row.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}

          {/* WAREHOUSE WORKSPACE */}
          {(simulatedRole === 'Warehouse Staff' || simulatedRole === 'Owner') && (
            <Card variant="default">
              <CardHeader>
                <CardTitle>Physical Stock & Multi-Warehouse Tracking</CardTitle>
                <CardDescription>
                  Review structural buffer limits and stock allocation maps.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { zone: 'Zone Mumbai-1', capacity: '82%', items: 'Poly-carbonates', status: 'Optimal' },
                    { zone: 'Zone Delhi-2', capacity: '95%', items: 'Industrial Casts', status: 'Restock Required' },
                    { zone: 'Zone Chennai-3', capacity: '41%', items: 'Chemical Resins', status: 'Sufficient' },
                  ].map((loc, idx) => (
                    <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-xl space-y-2">
                      <div className="flex justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                        <span>{loc.zone}</span>
                        <span className="text-blue-500">{loc.capacity}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-medium">Core Asset: {loc.items}</p>
                      <div className="w-full bg-slate-200 dark:bg-slate-850 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-blue-600 h-full rounded-full"
                          style={{ width: loc.capacity }}
                        />
                      </div>
                      <div className="flex justify-between items-center pt-2">
                        <Badge variant={loc.status.includes('Restock') ? 'warning' : 'success'}>
                          {loc.status}
                        </Badge>
                        <button
                          onClick={() => {
                            addAuditLog('Stock Buffer Adjusted', `Re-optimized storage allocation for ${loc.zone}.`, 'low');
                            showToast('Buffer Balanced', `${loc.zone} capacity optimized.`, 'success');
                          }}
                          className="text-[9px] font-bold text-blue-600 hover:underline cursor-pointer"
                        >
                          Balance Buffer
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* PROCUREMENT MANAGER WORKSPACE */}
          {(simulatedRole === 'Procurement Manager' || simulatedRole === 'Owner') && (
            <Card variant="default">
              <CardHeader className="flex justify-between items-center">
                <div>
                  <CardTitle>Vendor Supply Chains & Purchase Orders</CardTitle>
                  <CardDescription>
                    Review pipeline contracts and pending purchase requests.
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    addAuditLog(
                      'Purchase Order Dispatched',
                      'Issued PO #PO-2026-904 to Supreme Industries Ltd for industrial plastic polymers.',
                      'medium'
                    );
                    showToast('Purchase Order Routed', 'PO successfully dispatched to Supreme Industries.', 'success');
                  }}
                >
                  Create Fast PO
                </Button>
              </CardHeader>
              <CardContent className="space-y-4 text-xs font-sans">
                <div className="border border-slate-100 dark:border-slate-900 rounded-xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-900">
                  {[
                    { vendor: 'Supreme Industries Ltd', contract: 'Raw Plastics Polymers', value: '₹14,50,000', status: 'Awaiting Signatures' },
                    { vendor: 'Tata Steel Tubes', contract: 'Structural Iron Piping', value: '₹8,40,000', status: 'Dispatched for Delivery' },
                  ].map((po, idx) => (
                    <div key={idx} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-950/40">
                      <div>
                        <h4 className="font-bold text-slate-800 dark:text-white">{po.vendor}</h4>
                        <p className="text-[10px] text-slate-400 mt-1">Scope: {po.contract} | Value: {po.value}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="info">{po.status}</Badge>
                        <button
                          onClick={() => showToast('Vendor Pinged', 'Automated reminder dispatched via Whatsapp SMS.', 'success')}
                          className="text-[10px] font-bold text-blue-600 hover:underline cursor-pointer"
                        >
                          Ping Vendor
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

        </div>

        {/* Right side panel (Gemini Intelligence insights Center) */}
        <div className="lg:col-span-4 space-y-6">
          
          <Card variant="default" className="bg-slate-950 text-white relative overflow-hidden shadow-xl border border-slate-800">
            <div className="absolute top-[-20%] right-[-20%] w-48 h-48 bg-blue-600/15 rounded-full blur-2xl pointer-events-none" />
            
            <CardHeader className="border-b border-slate-850">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-blue-500/10 rounded-lg">
                  <Sparkles className="w-5 h-5 text-blue-400 animate-pulse" />
                </div>
                <div>
                  <CardTitle className="text-white text-sm">Bharat AI Engine</CardTitle>
                  <CardDescription className="text-slate-450 text-[10px]">
                    Continuous operational ledger validations.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-6 space-y-4">
              {loadingInsights ? (
                <div className="py-8 text-center text-xs text-slate-400 font-sans space-y-2">
                  <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p>Analyzing compliance models...</p>
                </div>
              ) : aiInsights.length > 0 ? (
                <div className="space-y-4">
                  {aiInsights.map((ins, idx) => (
                    <div key={idx} className="p-4 bg-white/5 dark:bg-slate-900/50 rounded-xl border border-white/5 space-y-2 text-left text-xs leading-relaxed">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-blue-400 leading-tight">{ins.title}</h4>
                        <Badge variant="success">High Impact</Badge>
                      </div>
                      <p className="text-slate-350 text-[11px] font-medium leading-relaxed">{ins.description}</p>
                      {ins.impact && (
                        <p className="text-[10px] text-emerald-400 font-bold italic pt-1">
                          ↳ Value Impact: {ins.impact}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-400 text-xs">
                  No active business forecasting suggested.
                </div>
              )}

              <div className="pt-2 border-t border-slate-850 flex items-center justify-between text-[9px] font-mono text-slate-500">
                <span>Auditor Source: {aiSource}</span>
                <button
                  onClick={fetchAiInsights}
                  className="hover:text-blue-400 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Refresh Audits
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Static deadlines widget */}
          <Card variant="default">
            <CardHeader>
              <CardTitle>Upcoming GST & Statutory Deadlines</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs font-sans text-left">
              {[
                { date: 'MAR 15', title: 'Quarterly GSTR-3B summary', desc: 'Auto-matching input tax credits.' },
                { date: 'MAR 22', title: 'Statutory compliance audit', desc: 'Phase 2 ledger lock validation.' },
              ].map((dead, idx) => (
                <div key={idx} className="flex gap-4 items-start">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center text-slate-500 border border-slate-100 dark:border-slate-800 shrink-0">
                    <span className="text-[9px] font-black leading-none">{dead.date.split(' ')[0]}</span>
                    <span className="text-sm font-black mt-1 leading-none">{dead.date.split(' ')[1]}</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-white leading-tight">{dead.title}</h4>
                    <p className="text-[10px] text-slate-400 mt-1 leading-normal">{dead.desc}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

        </div>

      </div>

    </div>
  );
};
