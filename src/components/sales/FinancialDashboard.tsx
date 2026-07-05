import React, { useState, useMemo } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import {
  TrendingUp, TrendingDown, DollarSign, Award, Landmark, AlertCircle, FileSpreadsheet,
  PieChart, BarChart3, ArrowDownLeft, ShieldCheck, Download, ChevronRight, Activity, Filter
} from 'lucide-react';

export const FinancialDashboard: React.FC = () => {
  const { salesOrders, customers, products, ledger } = useInventory();

  const [timePeriod, setTimePeriod] = useState<'today' | '30d' | '365d'>('30d');
  const [selectedSector, setSelectedSector] = useState('All');

  // Generate robust financial calculations
  const financials = useMemo(() => {
    // Total Revenue
    const baseRevenue = salesOrders.reduce((sum, o) => sum + o.total, 0);
    // Adjusted revenue depending on time filter simulation
    let revenue = baseRevenue;
    if (timePeriod === 'today') revenue = Math.round(baseRevenue * 0.08);
    else if (timePeriod === '30d') revenue = Math.round(baseRevenue * 0.45);

    // COGS is estimated at 60% of product cost base
    const cogs = Math.round(revenue * 0.62);
    const grossProfit = revenue - cogs;
    const grossMargin = revenue > 0 ? Math.round((grossProfit / revenue) * 100) : 0;

    // Accounts receivable (from outstanding customers)
    const receivables = customers.reduce((sum, c) => sum + (c.outstandingBalance || 0), 0);

    // GST Liability (pooled estimate)
    const gstLiability = Math.round(revenue * 0.15); // Average 15% mixed GST
    const cgst = Math.round(gstLiability / 2);
    const sgst = Math.round(gstLiability / 2);

    return {
      revenue,
      cogs,
      grossProfit,
      grossMargin,
      receivables,
      gstLiability,
      cgst,
      sgst
    };
  }, [salesOrders, customers, timePeriod]);

  // Aging Buckets for AR
  const agingBuckets = useMemo(() => {
    const total = financials.receivables;
    return [
      { name: 'Current (< 15 Days)', amount: Math.round(total * 0.55), color: 'bg-blue-500' },
      { name: 'Overdue (15-30 Days)', amount: Math.round(total * 0.25), color: 'bg-amber-500' },
      { name: 'Overdue (30-45 Days)', amount: Math.round(total * 0.15), color: 'bg-orange-500' },
      { name: 'Critical (45+ Days)', amount: Math.round(total * 0.05), color: 'bg-rose-500' }
    ];
  }, [financials.receivables]);

  // Monthly Revenue Trend (SVG Chart Data)
  const monthlyData = [
    { month: 'Jan', sales: 480000, cogs: 310000 },
    { month: 'Feb', sales: 520000, cogs: 340000 },
    { month: 'Mar', sales: 610000, cogs: 390000 },
    { month: 'Apr', sales: 590000, cogs: 375000 },
    { month: 'May', sales: 680000, cogs: 430000 },
    { month: 'Jun', sales: 740000, cogs: 470000 }
  ];

  const maxChartVal = 800000;

  // Payments Settle breakdown (UPI vs Cash vs Card vs Bank Wire)
  const paymentBreakdown = [
    { name: 'UPI Remittance', value: 45, color: 'text-blue-500', bg: 'bg-blue-500' },
    { name: 'Physical Cash', value: 25, color: 'text-emerald-500', bg: 'bg-emerald-500' },
    { name: 'Bank Wire / RTGS', value: 20, color: 'text-indigo-500', bg: 'bg-indigo-500' },
    { name: 'Corporate Cards', value: 10, color: 'text-amber-500', bg: 'bg-amber-500' }
  ];

  // GSTR-1 Slabs summary
  const gstrSlabs = [
    { slab: '5% FMCG Slab', base: Math.round(financials.revenue * 0.25), cgst: Math.round(financials.revenue * 0.25 * 0.025), sgst: Math.round(financials.revenue * 0.25 * 0.025) },
    { slab: '12% Processed Slab', base: Math.round(financials.revenue * 0.35), cgst: Math.round(financials.revenue * 0.35 * 0.06), sgst: Math.round(financials.revenue * 0.35 * 0.06) },
    { slab: '18% Standard Industrial', base: Math.round(financials.revenue * 0.30), cgst: Math.round(financials.revenue * 0.30 * 0.09), sgst: Math.round(financials.revenue * 0.30 * 0.09) },
    { slab: '28% Luxury Slab', base: Math.round(financials.revenue * 0.10), cgst: Math.round(financials.revenue * 0.10 * 0.14), sgst: Math.round(financials.revenue * 0.10 * 0.14) }
  ];

  return (
    <div className="space-y-6 text-left select-none">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-400">Financial Reporting &amp; GSTR</h2>
          <p className="text-xl font-black text-slate-900 dark:text-white mt-1">CFO Control Tower</p>
        </div>

        {/* Filters */}
        <div className="flex gap-2 h-8">
          <div className="flex bg-slate-100 dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider">
            {(['today', '30d', '365d'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setTimePeriod(period)}
                className={`cursor-pointer px-2.5 rounded-md transition-all ${
                  timePeriod === period
                    ? 'bg-white dark:bg-slate-950 text-blue-600 shadow-sm font-extrabold'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
                }`}
              >
                {period}
              </button>
            ))}
          </div>

          <Button size="xs" variant="outline" className="text-[10px] gap-1 hover:bg-slate-50 dark:hover:bg-slate-900">
            <Download className="w-3.5 h-3.5 text-blue-600" /> Export FY Audit
          </Button>
        </div>
      </div>

      {/* CFO METRIC ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card variant="glass">
          <CardContent className="p-4 space-y-1">
            <span className="text-[10px] font-black uppercase text-slate-400">Commercial Net Billing</span>
            <div className="text-xl font-black text-blue-650 dark:text-blue-400 font-mono">
              ₹{financials.revenue.toLocaleString('en-IN')}
            </div>
            <div className="flex items-center gap-1 text-[9px] text-emerald-600 font-black">
              <TrendingUp className="w-3.5 h-3.5" /> +14.2% versus last period
            </div>
          </CardContent>
        </Card>

        <Card variant="glass">
          <CardContent className="p-4 space-y-1">
            <span className="text-[10px] font-black uppercase text-slate-400">Estimated Cost of Goods (COGS)</span>
            <div className="text-xl font-black text-slate-700 dark:text-slate-300 font-mono">
              ₹{financials.cogs.toLocaleString('en-IN')}
            </div>
            <p className="text-[9px] text-slate-450">Estimated stock replacement valuation</p>
          </CardContent>
        </Card>

        <Card variant="glass">
          <CardContent className="p-4 space-y-1">
            <span className="text-[10px] font-black uppercase text-emerald-500">Gross Operating Profit</span>
            <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
              ₹{financials.grossProfit.toLocaleString('en-IN')}
            </div>
            <div className="text-[9px] font-black text-slate-400">
              Margins: <strong className="text-emerald-600">{financials.grossMargin}% Gross Ratio</strong>
            </div>
          </CardContent>
        </Card>

        <Card variant="glass">
          <CardContent className="p-4 space-y-1">
            <span className="text-[10px] font-black uppercase text-rose-500">Accounts Receivable (Risk Pool)</span>
            <div className="text-xl font-black text-rose-600 dark:text-rose-400 font-mono">
              ₹{financials.receivables.toLocaleString('en-IN')}
            </div>
            <p className="text-[9px] text-slate-450">Active debtor accounts balance</p>
          </CardContent>
        </Card>
      </div>

      {/* MAIN TWO-COLUMN SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* MONTHLY REVENUE BAR CHART & GSTR-1 SUMMARY (Left Col, 8 Units) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Custom SVG monthly trends graph */}
          <Card variant="default">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900">
              <CardTitle className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-blue-600" />
                <span>Monthly Billing &amp; COGS Performance (H1 FY26)</span>
              </CardTitle>
              <CardDescription className="text-[10px]">Dual tower comparison across sales invoice cycles</CardDescription>
            </CardHeader>

            <CardContent className="p-6">
              <div className="h-64 flex items-end justify-between gap-4 font-mono select-text">
                {monthlyData.map((data, idx) => {
                  const salesHeight = (data.sales / maxChartVal) * 100;
                  const cogsHeight = (data.cogs / maxChartVal) * 100;

                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
                      {/* Dual bars tower */}
                      <div className="w-full flex items-end gap-1 px-1.5 h-full relative">
                        {/* Grid lines */}
                        <div className="absolute inset-x-0 h-[1px] border-t border-slate-100 dark:border-slate-900" style={{ bottom: '25%' }}></div>
                        <div className="absolute inset-x-0 h-[1px] border-t border-slate-150 dark:border-slate-850" style={{ bottom: '50%' }}></div>
                        <div className="absolute inset-x-0 h-[1px] border-t border-slate-200 dark:border-slate-800" style={{ bottom: '75%' }}></div>

                        {/* COGS bar */}
                        <div
                          className="flex-1 bg-slate-300 dark:bg-slate-800 rounded-t-sm hover:opacity-85 transition-all relative group/bar"
                          style={{ height: `${cogsHeight}%` }}
                        >
                          <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] py-0.5 px-1.5 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap z-10 font-bold">
                            COGS: ₹{data.cogs.toLocaleString('en-IN')}
                          </div>
                        </div>

                        {/* Sales bar */}
                        <div
                          className="flex-1 bg-blue-600 hover:bg-blue-700 rounded-t-sm transition-all relative group/bar"
                          style={{ height: `${salesHeight}%` }}
                        >
                          <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-blue-900 text-white text-[9px] py-0.5 px-1.5 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap z-10 font-black">
                            Sales: ₹{data.sales.toLocaleString('en-IN')}
                          </div>
                        </div>
                      </div>

                      {/* Month label */}
                      <span className="text-[10px] font-bold text-slate-500 mt-2 block uppercase">{data.month}</span>
                    </div>
                  );
                })}
              </div>

              {/* Chart Legend */}
              <div className="flex gap-4 justify-center mt-4 border-t border-slate-100 dark:border-slate-900 pt-3 text-[10px] font-bold text-slate-500">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 bg-blue-600 rounded-xs"></div>
                  <span>Gross Billings</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 bg-slate-300 dark:bg-slate-800 rounded-xs"></div>
                  <span>Cost of Goods Sold (COGS)</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* GSTR-1 COMPLIANCE RECONCILIATION SUMMARY */}
          <Card variant="default">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900 flex flex-row justify-between items-center bg-slate-50/20">
              <div>
                <CardTitle className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Statutory GSTR-1 Tax Reconciliation</span>
                </CardTitle>
                <CardDescription className="text-[10px]">CGST/SGST collected splits mapped across standard tariff slabs</CardDescription>
              </div>
              <Badge className="font-mono bg-emerald-500/10 text-emerald-600 border-emerald-500/20">Regular GSTR-3B</Badge>
            </CardHeader>

            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-semibold select-text">
                <thead className="bg-slate-50 dark:bg-slate-900 text-[8px] uppercase font-bold text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5 border-b">Standard Tax Slabs</th>
                    <th className="px-4 py-2.5 border-b font-mono">Taxable Base value</th>
                    <th className="px-4 py-2.5 border-b">Central GST Rate</th>
                    <th className="px-4 py-2.5 border-b font-mono">CGST Collected</th>
                    <th className="px-4 py-2.5 border-b font-mono">SGST Collected</th>
                    <th className="px-4 py-2.5 border-b font-mono">Total GST pool</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-900 text-slate-750 dark:text-slate-250">
                  {gstrSlabs.map((slab, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 border-b">{slab.slab}</td>
                      <td className="px-4 py-3 border-b font-mono">₹{slab.base.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3 border-b text-slate-450">
                        {slab.slab.includes('5%') ? '2.5%' : slab.slab.includes('12%') ? '6.0%' : slab.slab.includes('18%') ? '9.0%' : '14.0%'}
                      </td>
                      <td className="px-4 py-3 border-b font-mono text-slate-500">₹{slab.cgst.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3 border-b font-mono text-slate-500">₹{slab.sgst.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3 border-b font-mono font-black text-blue-650 dark:text-blue-400">
                        ₹{(slab.cgst + slab.sgst).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50/50 dark:bg-slate-900/10 font-bold text-slate-900 dark:text-white">
                    <td className="px-4 py-3 border-b uppercase">Reconciled Totals</td>
                    <td className="px-4 py-3 border-b font-mono">₹{financials.revenue.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 border-b">---</td>
                    <td className="px-4 py-3 border-b font-mono">₹{financials.cgst.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 border-b font-mono">₹{financials.sgst.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 border-b font-mono font-black text-blue-600 dark:text-blue-450">
                      ₹{financials.gstLiability.toLocaleString('en-IN')}
                    </td>
                  </tr>
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>

        {/* PAYMENT MIX DONUT & DEBT AGING BUCKETS (Right Col, 4 Units) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Concentric Donut / Payment splits Mix */}
          <Card variant="default">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900">
              <CardTitle className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                <PieChart className="w-4 h-4 text-blue-600" />
                <span>Collections Settlement Mix</span>
              </CardTitle>
              <CardDescription className="text-[10px]">Share breakdown of received commercial payments</CardDescription>
            </CardHeader>

            <CardContent className="p-4 space-y-4">
              {/* Circular Ring SVG representation */}
              <div className="flex justify-center py-2 relative">
                <svg width="120" height="120" viewBox="0 0 36 36" className="w-28 h-28 transform -rotate-90">
                  <circle cx="18" cy="18" r="15.915" fill="none" className="stroke-slate-100 dark:stroke-slate-800" strokeWidth="2.5" />
                  
                  {/* Concentric Segments representation */}
                  {/* UPI: 45% (offset 0, stroke 45) */}
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#2563eb" strokeWidth="3" strokeDasharray="45 55" strokeDashoffset="0" />
                  {/* Cash: 25% (offset -45, stroke 25) */}
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" strokeWidth="3" strokeDasharray="25 75" strokeDashoffset="-45" />
                  {/* Bank Wire: 20% (offset -70, stroke 20) */}
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#6366f1" strokeWidth="3" strokeDasharray="20 80" strokeDashoffset="-70" />
                  {/* Cards: 10% (offset -90, stroke 10) */}
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" strokeWidth="3" strokeDasharray="10 90" strokeDashoffset="-90" />
                </svg>

                {/* Inner center text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
                  <span className="text-[15px] font-black text-slate-850 dark:text-white">FY 2026</span>
                  <span className="text-[8px] text-slate-400 uppercase tracking-widest font-black">Remits</span>
                </div>
              </div>

              {/* Legend List with progress indicators */}
              <div className="space-y-2 text-xs font-semibold">
                {paymentBreakdown.map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="flex items-center gap-1.5">
                        <div className={`w-2.5 h-2.5 rounded-full ${item.bg}`}></div>
                        <span className="text-slate-700 dark:text-slate-300 font-bold">{item.name}</span>
                      </span>
                      <strong className="font-mono">{item.value}%</strong>
                    </div>
                    {/* Tiny Progress bar */}
                    <div className="h-1 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                      <div className={`h-full ${item.bg}`} style={{ width: `${item.value}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* ACCOUNTS RECEIVABLE DEBT AGING BUCKETS */}
          <Card variant="default">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900">
              <CardTitle className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-500" />
                <span>Receivable Debt Aging Buckets</span>
              </CardTitle>
              <CardDescription className="text-[10px]">Risk analysis of outstanding invoices timeline</CardDescription>
            </CardHeader>

            <CardContent className="p-4 space-y-4">
              <div className="space-y-3 font-semibold text-xs select-text">
                {agingBuckets.map((bucket, idx) => {
                  const percentOfReceivables = financials.receivables > 0 ? (bucket.amount / financials.receivables) * 100 : 0;

                  return (
                    <div key={idx} className="space-y-1 bg-slate-50/50 dark:bg-slate-900/10 p-2.5 border border-slate-150 dark:border-slate-850 rounded-xl">
                      <div className="flex justify-between">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{bucket.name}</span>
                        <strong className="font-mono font-black text-slate-900 dark:text-white">
                          ₹{bucket.amount.toLocaleString('en-IN')}
                        </strong>
                      </div>
                      
                      {/* Meter bar */}
                      <div className="h-1.5 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden mt-1">
                        <div className={`h-full ${bucket.color}`} style={{ width: `${percentOfReceivables}%` }}></div>
                      </div>

                      <div className="text-[9px] text-slate-450 text-right mt-1 font-bold">
                        {Math.round(percentOfReceivables)}% of total outstanding receivables pool
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
