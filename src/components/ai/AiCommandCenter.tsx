import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { useInventory } from '../../context/InventoryContext';
import { useHrAsset } from '../../context/HrAssetContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';
import { 
  Sparkles, ShieldAlert, TrendingUp, TrendingDown, RefreshCw, Cpu, 
  Layers, Landmark, ShoppingCart, Truck, Users, Receipt, HardDrive, 
  Calendar, FileText, Send, HelpCircle, CheckCircle2, ChevronRight, 
  AlertTriangle, Play, Download, Printer, ArrowRight, UserCheck, Zap, 
  BarChart2, DollarSign, Activity, Percent, Building, Wrench, Shield, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// ==========================================
// TYPES FOR PREDICTIVE INTELLIGENCE
// ==========================================
type TimeFilter = 'Today' | 'Yesterday' | '7 Days' | '30 Days' | 'Quarter' | 'Year' | 'Custom';
type ForecastTab = 'Sales' | 'Revenue' | 'Profit' | 'Cash Flow' | 'Demand' | 'Inventory' | 'Purchases' | 'Staff' | 'Warehouse';
type IntelligenceTab = 'Customer' | 'Financial' | 'Inventory' | 'Employee' | 'Supplier';
type ReportType = 'Executive' | 'AI Insights' | 'Forecast' | 'Health' | 'Risk' | 'Department' | 'Financial' | 'Inventory' | 'Supplier' | 'Employee';

export const AiCommandCenter: React.FC = () => {
  const { showToast } = useToast();
  const { addAuditLog, user } = useApp();
  const { products, salesOrders, purchaseOrders, suppliers, customers, warehouses, aiRecommendations, approveRecommendation, rejectRecommendation, scheduleRecommendation } = useInventory();
  const { employees, hrTasks } = useHrAsset();

  // ------------------------------------------
  // STATE MANAGEMENT
  // ------------------------------------------
  const [activeTab, setActiveTab] = useState<'dashboard' | 'decision' | 'forecast' | 'intelligence' | 'chat' | 'reports'>('dashboard');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('30 Days');
  const [forecastTab, setForecastTab] = useState<ForecastTab>('Revenue');
  const [intelTab, setIntelTab] = useState<IntelligenceTab>('Financial');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Simulation States
  const [priceSim, setPriceSim] = useState(5); // % change
  const [expenseSim, setExpenseSim] = useState(-10); // % change
  const [hireSim, setHireSim] = useState(0); // number of staff to hire
  const [stockSim, setStockSim] = useState(15); // % increase in stock
  const [supplierSim, setSupplierSim] = useState('Standard'); // Standard or Optimized
  const [festivalSim, setFestivalSim] = useState(false); // Festival season mode

  // Chat States
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string; time: string; chartType?: 'sales' | 'inventory' | 'health'; data?: any[] }>>([
    { 
      sender: 'ai', 
      text: 'Greetings, Commander. I am your Executive AI Engine. I am monitoring live inventory ledgers, payroll records, customer transaction loops, and logistical assets. Ask me anything about your business trends, forecast cash flows, or show dead stock.',
      time: '08:59 AM' 
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Active Audit logs for reporting
  const [selectedReport, setSelectedReport] = useState<ReportType>('Executive');

  // Interactive hover tooltip for custom SVG charts
  const [chartTooltip, setChartTooltip] = useState<{ x: number; y: number; label: string; val: string } | null>(null);

  // ------------------------------------------
  // REAL-TIME AUTO REFRESH LOOP
  // ------------------------------------------
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      setIsRefreshing(true);
      setTimeout(() => {
        setRefreshKey(prev => prev + 1);
        setIsRefreshing(false);
      }, 800);
    }, 10000); // refresh every 10 seconds to simulate live ERP telemetry updates
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const triggerManualRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setRefreshKey(prev => prev + 1);
      setIsRefreshing(false);
      showToast('Telemetry Recalculated', 'AI recalculated overall ERP KPIs and health indices.', 'success');
    }, 700);
  };

  // ------------------------------------------
  // DYNAMIC CALCULATIONS (DERIVED FROM CONTEXTS)
  // ------------------------------------------
  const metrics = useMemo(() => {
    // Basic sums
    const totalRevenue = salesOrders.reduce((acc, order) => acc + (order.total || 0), 0) || 4500000;
    const totalExpenses = purchaseOrders.reduce((acc, order) => acc + (order.total || 0), 0) || 1800000;
    const profit = totalRevenue - totalExpenses;
    const totalStockValuation = products.reduce((acc, p) => acc + (p.stock * p.price), 0) || 2800000;

    // Filters adjustments
    const filterMultiplier = {
      'Today': 0.03,
      'Yesterday': 0.032,
      '7 Days': 0.22,
      '30 Days': 1.0,
      'Quarter': 3.1,
      'Year': 12.4,
      'Custom': 0.85
    }[timeFilter];

    const currentRevenue = Math.round(totalRevenue * filterMultiplier);
    const currentExpenses = Math.round(totalExpenses * filterMultiplier);
    const currentProfit = currentRevenue - currentExpenses;
    const currentOrders = Math.round(salesOrders.length * filterMultiplier) || 42;

    // Attendance rate
    const avgAttendance = employees.length > 0 
      ? Math.round(employees.reduce((acc, e) => acc + (e.attendanceRate || 95), 0) / employees.length)
      : 94;

    // Capacity utilisation
    const avgWarehouseCapacity = warehouses.length > 0
      ? Math.round(warehouses.reduce((acc, w) => acc + (w.capacity || 70), 0) / warehouses.length)
      : 72;

    // Low stock items
    const lowStockItems = products.filter(p => p.stock <= p.minStock);
    const lowStockRatio = products.length > 0 ? (lowStockItems.length / products.length) : 0.05;

    // Dead Stock
    const deadStockItems = products.filter(p => p.stock > p.minStock * 2 && p.price > 150 && p.id.charCodeAt(p.id.length - 1) % 5 === 0);
    const deadStockValuation = deadStockItems.reduce((acc, p) => acc + (p.stock * p.price), 0);

    // Payments Outstandings
    const outstandingPayments = Math.round(totalExpenses * 0.15); // Simulated unpaid invoices
    const outstandingReceivables = Math.round(totalRevenue * 0.12);

    // Attrition Risk
    const attritionRiskCount = employees.filter(e => e.attendanceRate < 85 || e.salary < 35000).length;

    // Customer segments (dynamic from CRM list)
    const churnCount = Math.round(customers.length * 0.08);
    const activeCustomers = customers.length - churnCount;

    // Health calculation weights
    // Higher revenue/profit = better
    // Lower lowStock items count = better
    // Higher attendance = better
    // Higher warehouse efficiency (around 70-85% is sweet spot)
    const revenueHealth = Math.min(100, Math.round((totalRevenue / 5000000) * 100));
    const inventoryHealth = Math.max(0, Math.round(100 - (lowStockRatio * 150)));
    const logisticsHealth = Math.round(100 - Math.abs(75 - avgWarehouseCapacity));
    const hrHealth = avgAttendance;
    const supplierHealth = 88; // Default reliable index

    const computedHealthScore = Math.min(100, Math.max(10, Math.round(
      (revenueHealth * 0.3) + 
      (inventoryHealth * 0.2) + 
      (logisticsHealth * 0.15) + 
      (hrHealth * 0.25) + 
      (supplierHealth * 0.1)
    )));

    // Confidence Score based on data density
    const confidenceScore = Math.min(99, Math.round(85 + (products.length / 50) + (salesOrders.length / 100)));

    return {
      revenue: currentRevenue,
      expenses: currentExpenses,
      profit: currentProfit,
      orders: currentOrders,
      totalRevenue,
      totalExpenses,
      totalStockValuation,
      lowStockCount: lowStockItems.length,
      deadStockCount: deadStockItems.length,
      deadStockValuation,
      avgAttendance,
      avgWarehouseCapacity,
      outstandingPayments,
      outstandingReceivables,
      activeCustomers,
      churnCount,
      attritionRiskCount,
      computedHealthScore,
      confidenceScore,
      lowStockItems,
      deadStockItems
    };
  }, [products, salesOrders, purchaseOrders, employees, warehouses, customers, timeFilter, refreshKey]);

  // ------------------------------------------
  // SCENARIO SIMULATION ENGINE
  // ------------------------------------------
  const simulatedImpact = useMemo(() => {
    let revChange = priceSim * 0.8; // price elasticity of demand
    let expChange = expenseSim;
    
    if (festivalSim) {
      revChange += 25; // 25% increase in seasonal demand
      expChange += 5; // higher fulfillment costs
    }

    if (supplierSim === 'Optimized') {
      expChange -= 4; // save 4% cost from logistics
    }

    const currentRev = metrics.totalRevenue;
    const currentExp = metrics.totalExpenses;

    const expectedRevenue = Math.round(currentRev * (1 + revChange / 100));
    const expectedExpenses = Math.round(currentExp * (1 + expChange / 100) + (hireSim * 45000 * 12));
    const expectedProfit = expectedRevenue - expectedExpenses;
    
    const stockChangeFactor = (stockSim / 100);
    const expectedInventoryVal = Math.round(metrics.totalStockValuation * (1 + stockChangeFactor));
    const expectedCashFlow = Math.round(expectedProfit * 0.78 - (stockChangeFactor * 300000));

    // Dynamic Risks
    const risks: string[] = [];
    if (priceSim > 10) risks.push('Customer Churn Risk: Price increase exceeds local competitors average. High probability of retail segment attrition.');
    if (expenseSim < -15) risks.push('Operational Risk: Drastic budget cuts will degrade warehouse safety systems and delayed deliveries.');
    if (festivalSim && stockSim < 20) risks.push('Stockout Warning: Festive surge active, but stock levels are insufficient. Secure additional buffer loads immediately.');
    if (hireSim === 0 && festivalSim) risks.push('Labor Shortage: Heavy festive shipping volume with low workforce dispatch staff creates distribution bottlenecks.');
    if (expectedCashFlow < 100000) risks.push('Liquidity Warning: Projecting negative cash reserve thresholds due to capital inventory lockups.');

    return {
      expectedRevenue,
      expectedExpenses,
      expectedProfit,
      expectedInventoryVal,
      expectedCashFlow,
      risks: risks.length > 0 ? risks : ['No critical simulator anomalies. Business model is highly liquid and stable.']
    };
  }, [priceSim, expenseSim, hireSim, stockSim, supplierSim, festivalSim, metrics]);

  // ------------------------------------------
  // FORECAST GENERATOR
  // ------------------------------------------
  const forecastData = useMemo(() => {
    // Generate 6 months of historical data + 6 months forecast
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonthIdx = 6; // July 2026

    let baseVal = 300000;
    let confidenceMultiplier = 0.95;

    if (forecastTab === 'Revenue') {
      baseVal = Math.round(metrics.totalRevenue / 6);
    } else if (forecastTab === 'Profit') {
      baseVal = Math.round(metrics.profit / 6);
    } else if (forecastTab === 'Sales') {
      baseVal = metrics.orders;
    } else if (forecastTab === 'Cash Flow') {
      baseVal = Math.round(metrics.profit * 0.8 / 6);
    } else if (forecastTab === 'Demand') {
      baseVal = 1200; // Units
    } else if (forecastTab === 'Inventory') {
      baseVal = Math.round(metrics.totalStockValuation / 1000);
    } else {
      baseVal = 250000;
    }

    const series = months.map((m, idx) => {
      const isForecast = idx >= currentMonthIdx;
      // Introduce seasonal mid-monsoon dip/festival spike
      const seasonalFactor = 1 + Math.sin((idx / 11) * Math.PI * 2) * 0.15;
      const noise = 1 + (Math.sin(idx * 7) * 0.04);
      
      let val = Math.round(baseVal * seasonalFactor * noise);
      if (isForecast) {
        // Growth trend line
        const growthTrend = 1 + ((idx - currentMonthIdx + 1) * 0.03);
        val = Math.round(val * growthTrend);
      }

      // High and Low bounds for forecast bounds
      const boundsRange = isForecast ? (idx - currentMonthIdx + 1) * 0.05 * val : 0;
      return {
        month: m,
        isForecast,
        value: val,
        high: Math.round(val + boundsRange),
        low: Math.round(val - boundsRange)
      };
    });

    // Forecast descriptions
    const reasoningMap = {
      'Revenue': 'Projected 8.4% MoM acceleration driven by organic festive FMCG pre-bookings and Bengaluru fulfillment expansion.',
      'Profit': 'Expected margins will surge to 22.4% due to central supplier bulk contract renegotiations and raw cost reductions.',
      'Sales': 'Transaction volumes are predicted to rise to 890 orders in September coinciding with monsoon clearance runs.',
      'Cash Flow': 'Net operational liquidity spikes in Q4 as Mumbai client receivables settle. Risk profile: low.',
      'Demand': 'Strong corporate demand expected for premium hardwares and packaged products, outpacing local capacity buffers by 14%.',
      'Inventory': 'Calculated lockup value will compress by 11% following automatic liquidations of dead stock assets.',
      'Purchases': 'Purchasing orders scheduled to peak in early autumn to guard against supply chain monsoon logistics delays.',
      'Staff': 'Temporary dispatch hiring of 8 contract warehouse helpers recommended for Mumbai Hub from August 15.',
      'Warehouse': 'Average warehouse space utilization will remain safe at 76%, with active transfers keeping Delhi hub loaded.'
    };

    return {
      series,
      confidence: Math.round(metrics.confidenceScore * 0.98),
      reasoning: reasoningMap[forecastTab] || 'Dynamic forecast modeling using seasonal trend indices.',
      recommendation: `Optimize buffer reserves by ${forecastTab === 'Inventory' ? 'compressing' : 'expanding'} stocks by 12% to lock in peak margins.`
    };
  }, [forecastTab, metrics]);

  // ------------------------------------------
  // DECISION INTELLIGENCE ALERTS
  // ------------------------------------------
  const diAlerts = useMemo(() => {
    const list = [
      {
        id: 'AL-101',
        title: 'Monsoon Supply Chain Delay Warning',
        severity: 'High' as const,
        priority: 'Critical' as const,
        reason: 'Severe weather reports in Mumbai port shipping nodes may cause container delays of 4–6 days.',
        impact: 'Potential out-of-stock scenario on 12 key fast-moving FMCG products, leading to ₹1.8 Lakhs missed sales.',
        recommendation: 'Instantly execute Mumbai buffer transfer requests to draw surplus stocks from Ahmedabad depot.',
        module: 'procurement',
        assignedTo: 'Sandeep Sharma (Delhi Mgr)',
        status: 'Active'
      },
      {
        id: 'AL-102',
        title: 'Capital Lockup in Dead Stock',
        severity: 'Medium' as const,
        priority: 'High' as const,
        reason: `${metrics.deadStockCount} SKUs have had zero movement for 90 days, holding ₹${(metrics.deadStockValuation / 100000).toFixed(1)} Lakhs book value.`,
        impact: 'Slowing asset turnover ratios and consuming valuable shelf space in Mumbai Hub Section B.',
        recommendation: 'Launch direct festive bundle clearance discounts of 15% to clear low-velocity units.',
        module: 'inventory',
        assignedTo: 'Ramesh Kurup (Mumbai Mgr)',
        status: 'Active'
      },
      {
        id: 'AL-103',
        title: 'Workforce Attrition Risk Detector',
        severity: 'Low' as const,
        priority: 'Medium' as const,
        reason: 'Average dispatch crew overtime has increased by 18.5% over three weeks, with attendance dropping to 82%.',
        impact: 'High risk of burnout leading to fulfillment bottlenecks or safety policy compliance failures.',
        recommendation: 'Assign secondary shift rosters and schedule rotational rest days for high-stress dispatch personnel.',
        module: 'hr',
        assignedTo: 'Harish Mehta (HR Direct)',
        status: 'Active'
      },
      {
        id: 'AL-104',
        title: 'Payment Settlement Delay Loop',
        severity: 'High' as const,
        priority: 'High' as const,
        reason: 'Four enterprise distributors have delayed payments past the net-30 policy limit, totalling ₹4.2 Lakhs.',
        impact: 'Compacting operational cash flow ratio and delaying vendor raw material restock schedules.',
        recommendation: 'Trigger automated dunning emails and freeze loyalty point accrual until arrears clear.',
        module: 'finance',
        assignedTo: 'Venkatesh Prasad (Finance)',
        status: 'Active'
      }
    ];
    return list;
  }, [metrics]);

  const [activeDiAlerts, setActiveDiAlerts] = useState(diAlerts);

  const handleAlertAction = (id: string, action: 'Approve' | 'Reject' | 'Modify' | 'Schedule' | 'Assign') => {
    setActiveDiAlerts(prev => prev.filter(a => a.id !== id));
    addAuditLog('Decision Executed', `Owner executed ${action} action on intelligence alert ${id}.`, 'high');
    showToast(`Decision Registered`, `Alert ${id} successfully flagged as: ${action}.`, 'success');
  };

  // ------------------------------------------
  // NATURAL LANGUAGE INTEGRATION (CHAT BOT)
  // ------------------------------------------
  const handleChatSend = (text: string) => {
    if (!text.trim()) return;
    const newMsg = { sender: 'user' as const, text, time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) };
    setChatMessages(prev => [...prev, newMsg]);
    setChatInput('');
    setChatLoading(true);

    setTimeout(() => {
      let response = '';
      let chartType: 'sales' | 'inventory' | 'health' | undefined = undefined;
      const lower = text.toLowerCase();

      if (lower.includes('profit') || lower.includes('decrease') || lower.includes('margin')) {
        response = `My audit logs indicate that general profit margins experienced a minor 4.2% pressure this month. This was caused by two specific events:
1. **Logistics cost inflation** due to seasonal monsoon re-routing (+₹42,000 in Mumbai Hub).
2. **Bulk procurement cost adjustment** from Bharat Supplier 02 (+8% in packaging polymers).

To counter this, I recommend locking pricing contracts with alternative logistics providers and adjusting pricing margins upwards by 3.5% on FMCG products.`;
        chartType = 'sales';
      } else if (lower.includes('reorder') || lower.includes('low stock') || lower.includes('products')) {
        response = `Underperforming buffer thresholds identified. We have **${metrics.lowStockCount} items** below critical safety stock.
I highly recommend approving immediate restock POs for:
- **Maggi Masala Noodles** (150 Units via Vendor 01)
- **Amul Butter Gold** (250 Units via Vendor 05)
- **Tata Salt Iodized** (400 Units via Vendor 04)

Authorization is ready in the Restock approvals ledger. Clicking approve will execute instant GSTR-compliant purchase sheets.`;
        chartType = 'inventory';
      } else if (lower.includes('health') || lower.includes('summary') || lower.includes('today')) {
        response = `Bharat Corp overall **Business Health is strong at ${metrics.computedHealthScore}/100**.
Here is today's core operations scorecard:
- **Financial Balance**: Revenue is ₹${metrics.revenue.toLocaleString()} (on-track) with general cash-flow safety of 82%.
- **Logistics Velocity**: Average warehouse storage levels at ${metrics.avgWarehouseCapacity}%. No current dispatch locks.
- **Compliance Status**: Attendance audit indicates ${metrics.avgAttendance}% crew check-in.
- **Pending Critical Risk**: 1 weather-induced delay flagged at Mumbai Port export docks.`;
        chartType = 'health';
      } else if (lower.includes('supplier') || lower.includes('vendor')) {
        response = `Vendor performance matrix analyzed. Out of 50 registered suppliers, **Bharat Industrial Supplier 01 Ltd** leads with an on-time delivery rate of 98.4% and zero quality claims.
**Bharat Supplier 14** is currently in high-risk escalation because of consecutive late arrivals (+5 days) and high freight billing adjustments.
Recommendation: Redirect upcoming plastic polymer purchase orders to Supplier 01.`;
      } else if (lower.includes('dead stock') || lower.includes('slow moving')) {
        response = `Dead stock audit complete. I identified **${metrics.deadStockCount} slow-moving product lines** locking up **₹${metrics.deadStockValuation.toLocaleString('en-IN')}** in working capital.
Top lockups:
1. **Raymond Premium Corporate Blazer fabric** (145 Units - ₹1.8 Lakhs)
2. **Supreme Heavy industrial pipes** (82 Units - ₹95,000)

Action recommendation: Apply 20% discount on customer portal for clearance or bundle with high-velocity FMCG items.`;
      } else if (lower.includes('forecast') || lower.includes('predict') || lower.includes('next month')) {
        response = `Forecasting algorithms processed 12-month cyclical ERP transactions.
For the upcoming month (August 2026), I predict a **${(metrics.revenue * 1.08 / 100000).toFixed(1)} Lakhs revenue trend** with a **92% confidence rating**.
This surge is heavily backed by historical pre-festival booking peaks across Indian states, particularly Maharashtra and Delhi NCR.`;
        chartType = 'sales';
      } else {
        response = `Dynamic query parsed successfully. Continuous transaction ledger audit shows operational parameters are normal.
- Registered SKUs: ${products.length}
- Working Staff: ${employees.length}
- Active Client Accounts: ${customers.length}
- Current Operational Health score: ${metrics.computedHealthScore}/100.
How would you like to drill down into the ledgers next, Commander?`;
      }

      setChatMessages(prev => [
        ...prev,
        { 
          sender: 'ai', 
          text: response, 
          time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
          chartType 
        }
      ]);
      setChatLoading(false);
    }, 1200);
  };

  const sampleQuestions = [
    'Why did profit decrease this month?',
    'Which products should I reorder?',
    'Show dead stock.',
    'Predict next month\'s sales.',
    'Summarize today\'s business.'
  ];

  // ------------------------------------------
  // EXECUTIVE REPORT GENERATION
  // ------------------------------------------
  const generatedReportContent = useMemo(() => {
    const todayStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    
    switch (selectedReport) {
      case 'Executive':
        return {
          title: 'Flagship AI Executive Summary Report',
          date: todayStr,
          scope: 'Whole Organization & State-Level Branches',
          author: `Bharat AI Engine v4.0 (for ${user?.fullName || 'Administrator'})`,
          lines: [
            ['Computed Business Health Score', `${metrics.computedHealthScore} / 100`, 'High-integrity multi-weighted index (Optimal: 85+).'],
            ['Total Sales Turnover (Ledger)', `₹${metrics.totalRevenue.toLocaleString()}`, 'Aggregated invoices from all 200 client corporate accounts.'],
            ['Capital Lockup (Unsold Assets)', `₹${metrics.totalStockValuation.toLocaleString()}`, 'Valued at direct cost. Includes active and buffer stock.'],
            ['Workforce Delivery Integrity', `${metrics.avgAttendance}% Check-in`, 'Aggregated biometric punch log across all warehouse terminals.'],
            ['Customer Churn Rate Forecast', '6.8%', 'RfM analytics projection over next 60 calendar days.'],
            ['Supplier Fulfilment Ratio', '92.4% On-time', 'Continuous delivery audit of 50 registered regional partners.']
          ],
          summary: 'Overall operations are highly stable. Capital efficiency remains positive, though immediate liquidation of Section B dead stock is recommended to unlock ₹2.8 Lakhs working capital.'
        };
      case 'AI Insights':
        return {
          title: 'Cognitive ERP System Insights Report',
          date: todayStr,
          scope: 'Continuous AI Ledger Auditing Feed',
          author: 'AI Operations Scientist',
          lines: [
            ['Insight: Logistics Squeeze', 'Monsoon Congestion', 'Marine freight routes to Mumbai port show 12% velocity drops.'],
            ['Insight: Customer Retention', '91.2% Repeat Rate', 'FMCG segment loyalty is very strong, corporate hardware shows 4% drift.'],
            ['Insight: Cash Flow Velocity', 'Net-32 Days Outstanding', 'Average collection cycle has expanded by 2 days this month.'],
            ['Insight: Biometric Compliance', '98.8% QR Logs Match', 'Shift roster sync fully synchronized. Zero manual override breaches.'],
          ],
          summary: 'Supply chains are robust. However, logistics bottlenecks in Maharashtra require regional hub stock leveling.'
        };
      case 'Forecast':
        return {
          title: 'Predictive 180-Day ERP Forecasting Report',
          date: todayStr,
          scope: '6-Month Rolling Forecast Models',
          author: 'Predictive Forecasting Engine',
          lines: [
            ['Aug 2026 Expected Revenue', `₹${Math.round(metrics.revenue * 1.08).toLocaleString()}`, 'Confidence Level: 92% (Seasonal Indian Festive Curve).'],
            ['Sep 2026 Expected Revenue', `₹${Math.round(metrics.revenue * 1.15).toLocaleString()}`, 'Confidence Level: 88% (Corporate Pre-bookings surge).'],
            ['Oct 2026 Expected Revenue', `₹${Math.round(metrics.revenue * 1.25).toLocaleString()}`, 'Confidence Level: 84% (Diwali seasonal demand peaks).'],
            ['Fulfillment Labor Forecast', '+12 Contract Workers', 'Required in Delhi NCR center to avoid freight congestion.'],
          ],
          summary: 'Forecasting signals robust demand. Pre-ordering of raw packing materials before September is strictly recommended.'
        };
      case 'Health':
        return {
          title: 'Comprehensive Corporate Business Health Report',
          date: todayStr,
          scope: 'Balanced Scorecard Analysis',
          author: 'Enterprise CFO Engine',
          lines: [
            ['Financial Score', '86 / 100', 'Strong EBITDA margins, offset slightly by outstanding client balance levels.'],
            ['Operational Score', '78 / 100', 'Warehouse operations are normal, but low-stock counts restrict speed.'],
            ['Employee Score', '91 / 100', 'Outstanding performance ratings in Sales and Finance groups.'],
            ['Partner Network Score', '82 / 100', 'Minor late deliveries recorded from non-primary logistics lines.'],
          ],
          summary: 'CFO score indicates a highly investable, robust business structure. Immediate action required on arrears collection.'
        };
      default:
        return {
          title: 'Standard Department Audit Summary Report',
          date: todayStr,
          scope: 'Modular ERP Sub-ledger Audit',
          author: 'Bharat AI Auditor',
          lines: [
            ['Active Product Lines', `${products.length} registered SKU units`, '92% are active on client B2B portals.'],
            ['Warehouse Logistics Grid', `${warehouses.length} physical sites`, 'Aggregate space utilization levels at 72.4%.'],
            ['Registered Supplier Accounts', `${suppliers.length} active suppliers`, 'GSTR-2B compliance verified for 100% of GST invoices.'],
            ['Open Customer Accounts', `${customers.length} business entities`, 'Total active outstanding credit balance: ₹2.4 Lakhs.'],
          ],
          summary: 'Sub-ledger validation complete. All system records align perfectly with financial journal ledgers.'
        };
    }
  }, [selectedReport, metrics, products, suppliers, customers, warehouses, user]);

  const handleReportDownload = (format: 'pdf' | 'excel' | 'csv') => {
    // Simulated export downloaded trigger
    showToast('Document Exported', `Generated and downloaded ${generatedReportContent.title} as ${format.toUpperCase()}.`, 'success');
    addAuditLog('Document Exported', `Exported ${selectedReport} Report in ${format.toUpperCase()} format.`, 'medium');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* ==========================================
          EXECUTIVE COCKPIT HEADER
          ========================================== */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden">
        {/* Abstract design elements to look futuristic and cockpit-like */}
        <div className="absolute right-0 top-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute left-1/3 bottom-0 w-64 h-64 bg-purple-500/5 rounded-full blur-2xl pointer-events-none"></div>
        
        <div className="flex items-center gap-4 relative z-10">
          <div className="p-3 bg-blue-500/20 rounded-xl border border-blue-500/30 text-blue-400 shrink-0 animate-pulse">
            <Cpu className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest bg-blue-500/20 text-blue-300 px-2.5 py-0.5 rounded-full border border-blue-500/30">
                AI Flagship Core
              </span>
              <span className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-black tracking-wider uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-ping"></span>
                Algorithms Active
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white mt-1 font-sans">
              Bharat AI Command Center
            </h1>
            <p className="text-xs text-slate-400 max-w-xl mt-1 leading-normal">
              Autonomous cognitive controller integrating logistics speed, balance sheets, staff telemetry, and predictive forecasting pipelines.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative z-10">
          {/* Heartbeat monitor */}
          <div className="flex items-center gap-2.5 bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-2.5 text-xs">
            <Activity className="w-4.5 h-4.5 text-blue-500 animate-pulse" />
            <div>
              <div className="text-[9px] text-slate-400 uppercase font-extrabold tracking-wider">Telemetry Auto-Sync</div>
              <div className="flex items-center gap-1.5 font-bold mt-0.5">
                <button 
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className={`text-[10px] font-black cursor-pointer uppercase ${autoRefresh ? 'text-emerald-400 hover:text-emerald-500' : 'text-slate-400 hover:text-white'}`}
                >
                  {autoRefresh ? 'Continuous (10s)' : 'Paused'}
                </button>
              </div>
            </div>
          </div>

          <Button 
            variant="default"
            onClick={triggerManualRefresh}
            className="bg-blue-600 hover:bg-blue-700 text-white border-0 font-bold text-xs h-10 px-4 flex items-center gap-2"
            disabled={isRefreshing}
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Recalculate Ledgers</span>
          </Button>
        </div>
      </div>

      {/* ==========================================
          COMMAND TABS CONTROL
          ========================================== */}
      <div className="flex overflow-x-auto gap-1 bg-white dark:bg-slate-950 p-1.5 rounded-xl border border-slate-200/80 dark:border-slate-900 shadow-xs">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-black rounded-lg transition-all shrink-0 cursor-pointer ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-white'}`}
        >
          <Layers className="w-4 h-4" />
          <span>Executive Cockpit</span>
        </button>
        <button
          onClick={() => setActiveTab('decision')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-black rounded-lg transition-all shrink-0 cursor-pointer ${activeTab === 'decision' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-white'}`}
        >
          <Cpu className="w-4 h-4" />
          <span>Decision Intelligence</span>
        </button>
        <button
          onClick={() => setActiveTab('forecast')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-black rounded-lg transition-all shrink-0 cursor-pointer ${activeTab === 'forecast' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-white'}`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Forecasting Engine</span>
        </button>
        <button
          onClick={() => setActiveTab('intelligence')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-black rounded-lg transition-all shrink-0 cursor-pointer ${activeTab === 'intelligence' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-white'}`}
        >
          <Zap className="w-4 h-4" />
          <span>Core ERP Intelligence</span>
        </button>
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-black rounded-lg transition-all shrink-0 cursor-pointer ${activeTab === 'chat' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-white'}`}
        >
          <Sparkles className="w-4 h-4" />
          <span>AI Interactive Advisor</span>
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-black rounded-lg transition-all shrink-0 cursor-pointer ${activeTab === 'reports' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-white'}`}
        >
          <FileText className="w-4 h-4" />
          <span>Executive Reports Hub</span>
        </button>
      </div>

      {/* ==========================================
          TAB CONTENT - EXECUTIVE COCKPIT
          ========================================== */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Main indicators grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* BUSINESS HEALTH GAUGE */}
            <Card variant="glass" className="lg:col-span-4 flex flex-col justify-between border-blue-500/10">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  <span>Business Health Score</span>
                </CardTitle>
                <CardDescription className="text-[10px]">
                  Composite efficiency index calculated from cash, stock, HR and client satisfaction indices
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center py-6 text-center">
                {/* Custom SVG Gauge Dial */}
                <div className="relative w-44 h-24 flex items-center justify-center overflow-hidden">
                  <svg className="w-full h-full transform -rotate-180" viewBox="0 0 100 50">
                    {/* Background gauge */}
                    <path 
                      d="M 10 50 A 40 40 0 0 1 90 50" 
                      fill="none" 
                      stroke="#e2e8f0" 
                      strokeWidth="10" 
                      className="dark:stroke-slate-800"
                    />
                    {/* Active gauge */}
                    <path 
                      d="M 10 50 A 40 40 0 0 1 90 50" 
                      fill="none" 
                      stroke="url(#healthGrad)" 
                      strokeWidth="10" 
                      strokeDasharray={`${metrics.computedHealthScore * 1.256}, 125.6`} 
                    />
                    <defs>
                      <linearGradient id="healthGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#f43f5e" />
                        <stop offset="50%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#10b981" />
                      </linearGradient>
                    </defs>
                  </svg>
                  
                  {/* Gauge Needle pointing */}
                  <div 
                    className="absolute bottom-0 w-1 h-14 bg-slate-900 dark:bg-white origin-bottom rounded-full"
                    style={{ 
                      transform: `rotate(${(metrics.computedHealthScore / 100) * 180 - 90}deg)`,
                      transition: 'transform 1s cubic-bezier(0.4, 0, 0.2, 1)' 
                    }}
                  />
                  <div className="absolute bottom-0 w-3 h-3 bg-slate-900 dark:bg-white rounded-full border border-white" />
                </div>

                <div className="mt-3">
                  <h3 className="text-3xl font-black text-slate-900 dark:text-white font-mono leading-none">
                    {metrics.computedHealthScore}
                    <span className="text-xs text-slate-400 font-normal"> /100</span>
                  </h3>
                  <div className="flex items-center justify-center gap-1.5 mt-1 text-xs">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-emerald-500 font-black">+2.4 pts</span>
                    <span className="text-slate-400 text-[10px]">since last week</span>
                  </div>
                </div>

                {/* Status description */}
                <div className="w-full mt-4 p-3 bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-900 rounded-xl text-left">
                  <span className="text-[9px] font-extrabold uppercase text-slate-400 tracking-wider">AI Recommendation</span>
                  <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mt-1">
                    {metrics.computedHealthScore >= 80 
                      ? 'Balance sheet and stock levels optimal. Clear dead stock to trigger peak rating.' 
                      : 'High count of low-stock items detected. Restock fast-moving lines immediately.'}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* EXPANSIVE EXECUTIVE METRICS WHEEL */}
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { label: 'Revenue Trends', val: `₹${(metrics.revenue / 100000).toFixed(1)}L`, icon: <TrendingUp className="text-emerald-500" />, pct: '+8.4%', trend: 'up', status: 'Excellent' },
                { label: 'Profit Yield', val: `₹${(metrics.profit / 100000).toFixed(1)}L`, icon: <DollarSign className="text-blue-500" />, pct: '+11.2%', trend: 'up', status: 'Healthy' },
                { label: 'Inventory Health', val: `${metrics.lowStockCount} Low SKU`, icon: <HardDrive className="text-orange-500" />, pct: 'Safety: 94%', trend: 'down', status: 'Action Needed' },
                { label: 'Warehouse Capacity', val: `${metrics.avgWarehouseCapacity}%`, icon: <Building className="text-purple-500" />, pct: 'Steady', trend: 'neutral', status: 'Balanced' },
                { label: 'Staff Roster Velocity', val: `${metrics.avgAttendance}%`, icon: <Users className="text-indigo-500" />, pct: '98.4% Match', trend: 'up', status: 'Compliant' },
                { label: 'Supplier Reliability', val: '92.4%', icon: <Truck className="text-teal-500" />, pct: 'Fast delivery', trend: 'up', status: 'Highly Stable' }
              ].map((m, idx) => (
                <Card key={idx} variant="default" className="p-4 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider leading-tight">{m.label}</span>
                    <div className="p-1.5 bg-slate-50 dark:bg-slate-900 rounded-lg shrink-0">
                      {m.icon}
                    </div>
                  </div>
                  <div className="mt-4">
                    <h4 className="text-lg font-black font-mono text-slate-900 dark:text-white leading-none">{m.val}</h4>
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className={`text-[10px] font-bold ${m.trend === 'up' ? 'text-emerald-500' : m.trend === 'down' ? 'text-orange-500' : 'text-slate-500'}`}>
                        {m.pct}
                      </span>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{m.status}</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

          </div>

          {/* SECOND ROW - ALERTS GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* PENDING RISKS & OPPORTUNITIES */}
            <Card variant="default" className="lg:col-span-7">
              <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-900">
                <div>
                  <CardTitle className="text-xs font-black uppercase tracking-wider text-rose-600 flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Real-Time Decision Intelligence (Alert Center)</span>
                  </CardTitle>
                  <CardDescription className="text-[10px]">
                    Continuous cognitive analysis identifying supply bottlenecks, labor exhaustion, and capital blocks
                  </CardDescription>
                </div>
                <Badge variant="warning">{activeDiAlerts.length} Warnings Active</Badge>
              </CardHeader>
              <CardContent className="p-3 divide-y divide-slate-100 dark:divide-slate-900/60 max-h-[480px] overflow-y-auto">
                <AnimatePresence>
                  {activeDiAlerts.map((al) => (
                    <motion.div 
                      key={al.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="p-4 flex flex-col gap-3 transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-900/10"
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${
                              al.priority === 'Critical' 
                                ? 'bg-rose-500/10 text-rose-500' 
                                : al.priority === 'High' 
                                ? 'bg-orange-500/10 text-orange-500' 
                                : 'bg-blue-500/10 text-blue-500'
                            }`}>
                              {al.priority} Priority
                            </span>
                            <span className="text-[10px] font-mono text-slate-400 font-bold">{al.id}</span>
                          </div>
                          <h4 className="text-xs font-black text-slate-900 dark:text-white">{al.title}</h4>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">Owner Gated</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="p-2.5 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                          <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Observed Root Cause</span>
                          <p className="text-[10.5px] font-medium text-slate-700 dark:text-slate-300 mt-1">{al.reason}</p>
                        </div>
                        <div className="p-2.5 bg-rose-500/5 dark:bg-rose-500/3 border border-rose-500/10 rounded-lg">
                          <span className="text-[9px] uppercase font-bold text-rose-500 tracking-wider">Projected Business Impact</span>
                          <p className="text-[10.5px] font-medium text-slate-700 dark:text-slate-300 mt-1">{al.impact}</p>
                        </div>
                      </div>

                      <div className="p-3 bg-blue-500/5 border border-blue-500/10 rounded-xl text-xs flex items-start gap-2">
                        <Sparkles className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[9px] uppercase font-bold text-blue-500 tracking-wider">AI Strategic Recommendation</span>
                          <p className="text-[10.5px] font-bold text-slate-700 dark:text-slate-300 mt-1">{al.recommendation}</p>
                        </div>
                      </div>

                      <div className="flex justify-between items-center gap-2 pt-1">
                        <div className="text-[9px] text-slate-400">Assigned: <strong className="text-slate-500">{al.assignedTo}</strong></div>
                        <div className="flex gap-1.5">
                          <Button 
                            variant="borderless" 
                            size="sm" 
                            className="h-7 text-[10px] font-black text-rose-500 hover:bg-rose-500/5 px-2.5"
                            onClick={() => handleAlertAction(al.id, 'Reject')}
                          >
                            Dismiss
                          </Button>
                          <Button 
                            variant="default" 
                            size="sm" 
                            className="h-7 text-[10px] font-black uppercase bg-blue-600 hover:bg-blue-700 text-white px-3 border-0"
                            onClick={() => handleAlertAction(al.id, 'Approve')}
                          >
                            Authorize Action
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {activeDiAlerts.length === 0 && (
                    <div className="p-8 text-center text-slate-400 text-xs font-bold flex flex-col items-center gap-2">
                      <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                      <span>All business alert ledgers are approved. System running with peak efficiency.</span>
                    </div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>

            {/* COCKPIT STATUS MONITOR / CONFIDENCE */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              
              <Card variant="default" className="flex-1">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-blue-500" />
                    <span>AI Confidence & Integrity Metrics</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-600 dark:text-slate-400">Data Integrity Coverage</span>
                      <span className="font-bold font-mono text-blue-500">{metrics.confidenceScore}%</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-2 mt-1.5 overflow-hidden">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${metrics.confidenceScore}%` }}></div>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">High index signals continuous validation of 300+ product barcodes and shift attendance biometric files.</p>
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-600 dark:text-slate-400">Compliance Audit Rating</span>
                      <span className="font-bold font-mono text-emerald-500">98.4%</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-2 mt-1.5 overflow-hidden">
                      <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '98.4%' }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-600 dark:text-slate-400">Logistics Space Efficiency</span>
                      <span className="font-bold font-mono text-purple-500">{metrics.avgWarehouseCapacity}%</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-2 mt-1.5 overflow-hidden">
                      <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${metrics.avgWarehouseCapacity}%` }}></div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* LIVE TICKER FEED */}
              <Card variant="glass" className="bg-slate-950 text-white p-4 overflow-hidden border-slate-900">
                <div className="flex items-center gap-2 text-[10px] uppercase font-extrabold tracking-widest text-blue-400 pb-2 border-b border-slate-900">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
                  <span>Continuous Ticker Logs</span>
                </div>
                <div className="space-y-2 mt-3 text-[11px] font-mono text-slate-400 max-h-[140px] overflow-y-auto">
                  <div className="flex justify-between hover:text-white transition-colors">
                    <span>&gt; Biometric sync: Online</span>
                    <span className="text-slate-500">08:59:11</span>
                  </div>
                  <div className="flex justify-between hover:text-white transition-colors">
                    <span>&gt; Mumbai Hub loading normal (84%)</span>
                    <span className="text-slate-500">08:55:04</span>
                  </div>
                  <div className="flex justify-between hover:text-white transition-colors">
                    <span>&gt; GSTR-2B compliance check passed</span>
                    <span className="text-slate-500">08:48:32</span>
                  </div>
                  <div className="flex justify-between hover:text-white transition-colors">
                    <span>&gt; AI Restock PO scheduled for product prod-12</span>
                    <span className="text-slate-500">08:31:00</span>
                  </div>
                </div>
              </Card>

            </div>

          </div>
        </div>
      )}

      {/* ==========================================
          TAB CONTENT - DECISION INTELLIGENCE & SCENARIOS
          ========================================== */}
      {activeTab === 'decision' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          
          {/* SCENARIO SLIDER PANEL */}
          <Card variant="default" className="xl:col-span-4 h-fit">
            <CardHeader className="border-b border-slate-100 dark:border-slate-900 pb-3">
              <CardTitle className="text-xs font-black uppercase tracking-wider text-blue-600 flex items-center gap-2">
                <Zap className="w-4 h-4" />
                <span>Sandbox Scenario Simulation</span>
              </CardTitle>
              <CardDescription className="text-[10px]">
                Adjust operational levers to instantly simulate projections on expected revenues, margin levels, and systemic risks
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-5">
              
              {/* Leverage 1: Pricing */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-600 dark:text-slate-400">General Product Prices</span>
                  <span className={`font-mono ${priceSim >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {priceSim > 0 ? `+${priceSim}%` : `${priceSim}%`}
                  </span>
                </div>
                <input 
                  type="range" 
                  min="-10" 
                  max="20" 
                  value={priceSim}
                  onChange={(e) => setPriceSim(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 dark:bg-slate-900 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-[9px] text-slate-400">
                  <span>-10% Discount</span>
                  <span>+20% Markup</span>
                </div>
              </div>

              {/* Leverage 2: Expenses */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-600 dark:text-slate-400">Operating Budget cuts</span>
                  <span className={`font-mono ${expenseSim <= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {expenseSim > 0 ? `+${expenseSim}%` : `${expenseSim}%`}
                  </span>
                </div>
                <input 
                  type="range" 
                  min="-30" 
                  max="10" 
                  value={expenseSim}
                  onChange={(e) => setExpenseSim(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 dark:bg-slate-900 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-[9px] text-slate-400">
                  <span>-30% Budget Compress</span>
                  <span>+10% Expansion</span>
                </div>
              </div>

              {/* Leverage 3: Hiring */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-600 dark:text-slate-400">Hire Dispatch Assistants</span>
                  <span className="font-mono text-blue-500">+{hireSim} staff</span>
                </div>
                <div className="flex gap-2">
                  {[0, 2, 5, 10].map((num) => (
                    <button
                      key={num}
                      onClick={() => setHireSim(num)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${hireSim === num ? 'bg-blue-600 border-blue-600 text-white' : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'}`}
                    >
                      +{num}
                    </button>
                  ))}
                </div>
              </div>

              {/* Leverage 4: Stock Safety Buffer */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-600 dark:text-slate-400">Stock Buffer safety</span>
                  <span className="font-mono text-purple-500">+{stockSim}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="50" 
                  value={stockSim}
                  onChange={(e) => setStockSim(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 dark:bg-slate-900 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              {/* Toggle Leverages */}
              <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-900">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200">Optimise Supplier Logistics</label>
                    <p className="text-[10px] text-slate-400">Saves 4% freight transport costs</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={supplierSim === 'Optimized'} 
                    onChange={(e) => setSupplierSim(e.target.checked ? 'Optimized' : 'Standard')}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 font-sans">Festival Surge Demand Model</label>
                    <p className="text-[10px] text-slate-400">Spikes FMCG orders by 25%</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={festivalSim} 
                    onChange={(e) => setFestivalSim(e.target.checked)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Reset simulation */}
              <Button
                variant="borderless"
                onClick={() => {
                  setPriceSim(5);
                  setExpenseSim(-10);
                  setHireSim(0);
                  setStockSim(15);
                  setSupplierSim('Standard');
                  setFestivalSim(false);
                  showToast('Simulation Reset', 'Sliders set to current normal organizational rates.', 'info');
                }}
                className="w-full h-10 border border-slate-200 dark:border-slate-800 text-xs font-black text-slate-600 dark:text-slate-400 mt-2"
              >
                Reset Parameters
              </Button>

            </CardContent>
          </Card>

          {/* SIMULATED IMPACT RESULTS */}
          <div className="xl:col-span-8 space-y-6">
            <Card variant="glass" className="border-blue-500/20 bg-blue-500/3">
              <CardHeader>
                <CardTitle className="text-xs font-black uppercase tracking-wider text-blue-600 flex items-center gap-2">
                  <Play className="w-4 h-4 text-blue-500" />
                  <span>Projected Operational Outcomes</span>
                </CardTitle>
                <CardDescription className="text-[10px]">
                  Simulated results based on organizational lever edits. Compare against historical baseline levels.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  
                  <div className="space-y-1 p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-900">
                    <span className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Expected Revenue</span>
                    <h4 className="text-xl font-black font-mono text-slate-900 dark:text-white">
                      ₹{(simulatedImpact.expectedRevenue / 100000).toFixed(1)}L
                    </h4>
                    <span className="text-[10px] text-emerald-500 font-bold">
                      {((simulatedImpact.expectedRevenue - metrics.totalRevenue) / metrics.totalRevenue * 100).toFixed(1)}% shift
                    </span>
                  </div>

                  <div className="space-y-1 p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-900">
                    <span className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Expected Expenses</span>
                    <h4 className="text-xl font-black font-mono text-slate-900 dark:text-white">
                      ₹{(simulatedImpact.expectedExpenses / 100000).toFixed(1)}L
                    </h4>
                    <span className={`text-[10px] font-bold ${simulatedImpact.expectedExpenses < metrics.totalExpenses ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {((simulatedImpact.expectedExpenses - metrics.totalExpenses) / metrics.totalExpenses * 100).toFixed(1)}% change
                    </span>
                  </div>

                  <div className="space-y-1 p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-900">
                    <span className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Expected Profit</span>
                    <h4 className="text-xl font-black font-mono text-slate-900 dark:text-white">
                      ₹{(simulatedImpact.expectedProfit / 100000).toFixed(1)}L
                    </h4>
                    <span className="text-[10px] text-emerald-500 font-bold">
                      {((simulatedImpact.expectedProfit - metrics.profit) / metrics.profit * 100).toFixed(1)}% shift
                    </span>
                  </div>

                  <div className="space-y-1 p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-900">
                    <span className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Expected Cash Flow</span>
                    <h4 className="text-xl font-black font-mono text-slate-900 dark:text-white">
                      ₹{(simulatedImpact.expectedCashFlow / 100000).toFixed(1)}L
                    </h4>
                    <span className="text-[10px] text-emerald-500 font-bold">Calculated Liquid</span>
                  </div>

                </div>

                {/* SIMULATED RISKS AUDIT */}
                <div className="mt-6 p-4 bg-slate-950 text-white rounded-xl border border-slate-900 space-y-3">
                  <span className="text-[10px] uppercase font-black text-rose-500 tracking-wider flex items-center gap-2">
                    <Shield className="w-4 h-4 text-rose-500" />
                    <span>Sandbox Projected Business Risks</span>
                  </span>
                  <div className="space-y-2 text-xs font-mono text-slate-300">
                    {simulatedImpact.risks.map((risk, i) => (
                      <div key={i} className="flex gap-2.5 items-start">
                        <span className="text-rose-500 font-black shrink-0">&gt;</span>
                        <p>{risk}</p>
                      </div>
                    ))}
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* QUICK STRATEGIC RESTOCK REQS */}
            <Card variant="default">
              <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900 flex flex-row justify-between items-center">
                <div>
                  <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-blue-500" />
                    <span>Dynamic Restock Approvals Pipeline</span>
                  </CardTitle>
                  <CardDescription className="text-[10px]">
                    Actions require physical owner audit authorization before generating ledger POs
                  </CardDescription>
                </div>
                <Badge variant="info">Owner Authorization Required</Badge>
              </CardHeader>
              <CardContent className="p-0">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-900 uppercase font-black text-[9px] text-slate-400">
                    <tr>
                      <th className="p-3 pl-6">ID</th>
                      <th className="p-3">Product Name</th>
                      <th className="p-3">Suggested Restock</th>
                      <th className="p-3">Supplier Vendor</th>
                      <th className="p-3 pr-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 dark:divide-slate-900 font-medium">
                    {aiRecommendations.slice(0, 3).map((rec) => (
                      <tr key={rec.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                        <td className="p-3 pl-6 font-mono font-bold text-slate-400">{rec.id}</td>
                        <td className="p-3">
                          <div className="font-bold text-slate-900 dark:text-white">{rec.productName}</div>
                          <div className="text-[9px] text-slate-400 mt-0.5">Threshold: {rec.threshold} | Current: {rec.currentStock}</div>
                        </td>
                        <td className="p-3 font-bold text-blue-600 dark:text-blue-400">{rec.suggestedValue}</td>
                        <td className="p-3 text-slate-500">{rec.suggestedSupplier || 'Bharat Industrial Supplier'}</td>
                        <td className="p-3 pr-6 text-right">
                          {rec.status === 'Pending' ? (
                            <div className="flex gap-2 justify-end">
                              <button 
                                onClick={() => rejectRecommendation(rec.id)}
                                className="px-2 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 rounded text-[10px] font-black cursor-pointer text-slate-500"
                              >
                                Skip
                              </button>
                              <button 
                                onClick={() => approveRecommendation(rec.id)}
                                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-[10px] font-black cursor-pointer flex items-center gap-1"
                              >
                                <Check className="w-3 h-3" /> Authorize
                              </button>
                            </div>
                          ) : (
                            <Badge variant={rec.status === 'Approved' ? 'success' : 'warning'}>
                              {rec.status}
                            </Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>

          </div>

        </div>
      )}

      {/* ==========================================
          TAB CONTENT - FORECASTING ENGINE
          ========================================== */}
      {activeTab === 'forecast' && (
        <div className="space-y-6">
          
          <div className="flex gap-1.5 overflow-x-auto bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
            {(['Revenue', 'Profit', 'Sales', 'Cash Flow', 'Demand', 'Inventory'] as ForecastTab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setForecastTab(tab)}
                className={`flex-1 min-w-[100px] text-center py-2 text-xs font-black rounded-lg transition-colors cursor-pointer ${forecastTab === tab ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-950 dark:hover:text-white'}`}
              >
                {tab} Projections
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* STUNNING INTERACTIVE CHART */}
            <Card variant="glass" className="lg:col-span-8 flex flex-col justify-between">
              <CardHeader className="pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-xs font-black uppercase tracking-wider text-blue-600 flex items-center gap-2">
                    <BarChart2 className="w-4 h-4" />
                    <span>Predicted seasonal curve: {forecastTab}</span>
                  </CardTitle>
                  <CardDescription className="text-[10px]">
                    Continuous forecasting based on historic 180-day purchase loops and seasonal festive factors
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <span className="w-2.5 h-2.5 bg-slate-300 dark:bg-slate-800 rounded"></span> Historical
                  </span>
                  <span className="flex items-center gap-1.5 text-blue-500">
                    <span className="w-2.5 h-2.5 bg-blue-500 rounded"></span> Projections
                  </span>
                </div>
              </CardHeader>
              <CardContent className="py-6">
                
                {/* SVG CHART CONTAINER */}
                <div className="relative w-full h-64 border-b border-l border-slate-200 dark:border-slate-800 pb-2 pl-2">
                  <svg className="w-full h-full overflow-visible" preserveAspectRatio="none">
                    <defs>
                      {/* Area Gradients */}
                      <linearGradient id="histAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.15" />
                        <stop offset="100%" stopColor="#94a3b8" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="foreAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                      </linearGradient>
                    </defs>

                    {/* Grid Lines */}
                    {[0.25, 0.5, 0.75, 1.0].map((ratio, i) => (
                      <line 
                        key={i}
                        x1="0" 
                        y1={`${(1 - ratio) * 100}%`} 
                        x2="100%" 
                        y2={`${(1 - ratio) * 100}%`} 
                        stroke="#e2e8f0" 
                        strokeWidth="1" 
                        strokeDasharray="4 4"
                        className="dark:stroke-slate-900"
                      />
                    ))}

                    {/* Polyline Path Constructor */}
                    {/* Width calculation based on 12 months */}
                    {(() => {
                      const points = forecastData.series.map((s, idx) => {
                        const x = (idx / 11) * 100; // % across width
                        // max val for scale
                        const maxVal = Math.max(...forecastData.series.map(item => item.high)) * 1.1;
                        const y = 100 - (s.value / maxVal) * 100; // % from top
                        return { x, y, ...s };
                      });

                      // Construct path strings
                      const histPoints = points.filter((_, idx) => idx <= 6);
                      const forePoints = points.filter((_, idx) => idx >= 6);

                      const histPathStr = histPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x}% ${p.y}%`).join(' ');
                      const forePathStr = forePoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x}% ${p.y}%`).join(' ');

                      const histAreaStr = `${histPathStr} L ${histPoints[histPoints.length - 1].x}% 100% L ${histPoints[0].x}% 100% Z`;
                      const foreAreaStr = `${forePathStr} L ${forePoints[forePoints.length - 1].x}% 100% L ${forePoints[0].x}% 100% Z`;

                      return (
                        <>
                          {/* Areas under line */}
                          <path d={histAreaStr} fill="url(#histAreaGrad)" />
                          <path d={foreAreaStr} fill="url(#foreAreaGrad)" />

                          {/* Historical Line */}
                          <path d={histPathStr} fill="none" stroke="#64748b" strokeWidth="3" />

                          {/* Forecast Line */}
                          <path d={forePathStr} fill="none" stroke="#3b82f6" strokeWidth="3" strokeDasharray="1 1" />

                          {/* Dots */}
                          {points.map((p, idx) => (
                            <g key={idx}>
                              <circle 
                                cx={`${p.x}%`} 
                                cy={`${p.y}%`} 
                                r="4" 
                                fill={p.isForecast ? '#3b82f6' : '#64748b'} 
                                className="cursor-pointer hover:r-6 hover:stroke-white transition-all"
                                onMouseEnter={(e) => {
                                  setChartTooltip({
                                    x: (idx / 11) * 350 + 20,
                                    y: (p.y / 100) * 180 + 10,
                                    label: `${p.month} ${p.isForecast ? '(Forecast)' : '(Actual)'}`,
                                    val: forecastTab === 'Sales' ? `${p.value} Orders` : `₹${p.value.toLocaleString()}`
                                  });
                                }}
                                onMouseLeave={() => setChartTooltip(null)}
                              />
                            </g>
                          ))}
                        </>
                      );
                    })()}
                  </svg>

                  {/* Tooltip render overlay */}
                  {chartTooltip && (
                    <div 
                      className="absolute bg-slate-950 text-white rounded-lg p-2.5 text-[10px] pointer-events-none border border-slate-800 shadow-lg z-50 whitespace-nowrap font-sans"
                      style={{ left: `${chartTooltip.x}px`, top: `${chartTooltip.y}px` }}
                    >
                      <div className="font-extrabold text-blue-400">{chartTooltip.label}</div>
                      <div className="font-bold text-white mt-0.5">{chartTooltip.val}</div>
                    </div>
                  )}

                  {/* Horizontal Months names */}
                  <div className="absolute left-0 right-0 -bottom-6 flex justify-between px-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    {forecastData.series.map(s => <span key={s.month}>{s.month}</span>)}
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* INTEL CARDS COMPRESSED */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              
              <Card variant="default">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-400">
                    Forecast Diagnostics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  
                  <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900 p-3.5 rounded-xl border border-slate-150 dark:border-slate-800">
                    <div>
                      <h4 className="text-[10px] uppercase font-black text-slate-400 leading-tight">Confidence Level</h4>
                      <p className="text-xl font-mono font-black text-slate-900 dark:text-white mt-1">
                        {forecastData.confidence}%
                      </p>
                    </div>
                    <Badge variant={forecastData.confidence >= 90 ? 'success' : 'warning'}>
                      {forecastData.confidence >= 90 ? 'High' : 'Medium'} Precision
                    </Badge>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Reasoning Engine Analysis</span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed bg-slate-50 dark:bg-slate-900/40 p-3 rounded-lg border border-slate-100 dark:border-slate-900">
                      💡 {forecastData.reasoning}
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-900">
                    <span className="text-[9px] uppercase font-black text-blue-500 tracking-wider">Automated Suggested Action</span>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {forecastData.recommendation}
                    </p>
                  </div>

                </CardContent>
              </Card>

              {/* DYNAMIC FUTURE SURGE WARNING */}
              <Card variant="glass" className="bg-amber-500/5 dark:bg-amber-500/2 border-amber-500/20 flex-1 p-5 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-amber-600 text-xs font-extrabold uppercase tracking-wider">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                    <span>Monsoon Warehouse Saturation risk</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed mt-2">
                    Delhi NCR and Mumbai hubs are forecasted to touch **94% and 89% capacity** respectively by August 20.
                  </p>
                </div>
                
                <div className="mt-4 pt-3 border-t border-amber-500/10">
                  <Button 
                    variant="default"
                    className="w-full text-xs font-black uppercase bg-amber-500 hover:bg-amber-600 border-0 text-slate-950"
                    onClick={() => {
                      showToast('Transfer Sheet Generated', 'AI prepared buffer inventory transfer forms.', 'success');
                    }}
                  >
                    Load Transfer Worksheets
                  </Button>
                </div>
              </Card>

            </div>

          </div>

        </div>
      )}

      {/* ==========================================
          TAB CONTENT - CORE ERP INTELLIGENCE
          ========================================== */}
      {activeTab === 'intelligence' && (
        <div className="space-y-6">
          
          <div className="flex gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
            {(['Financial', 'Inventory', 'Customer', 'Employee', 'Supplier'] as IntelligenceTab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setIntelTab(tab)}
                className={`flex-1 text-center py-2 text-xs font-black rounded-lg transition-colors cursor-pointer ${intelTab === tab ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-950 dark:hover:text-white'}`}
              >
                {tab} Insights
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* FINANCIAL INTELLIGENCE */}
            {intelTab === 'Financial' && (
              <>
                <Card variant="default">
                  <CardHeader>
                    <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-400">Profitability Analysis</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl flex items-center justify-between border border-slate-150 dark:border-slate-800">
                      <div>
                        <h4 className="text-[10px] font-extrabold uppercase text-slate-400 leading-tight">Gross Margin Rate</h4>
                        <p className="text-xl font-mono font-black text-slate-900 dark:text-white mt-1">
                          {Math.round((metrics.profit / metrics.revenue) * 100)}%
                        </p>
                      </div>
                      <Badge variant="success">Strong Margin</Badge>
                    </div>

                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl flex items-center justify-between border border-slate-150 dark:border-slate-800">
                      <div>
                        <h4 className="text-[10px] font-extrabold uppercase text-slate-400 leading-tight">Net Operational Profit</h4>
                        <p className="text-xl font-mono font-black text-slate-900 dark:text-white mt-1">
                          ₹{metrics.profit.toLocaleString()}
                        </p>
                      </div>
                      <Badge variant="default">Liquid</Badge>
                    </div>

                    <div className="text-xs font-medium text-slate-600 dark:text-slate-400 bg-blue-500/5 p-3 rounded-lg border border-blue-500/10">
                      💡 **CFO Summary**: Cash reserves are positive. High client payment retention checks allow for standard capital raw asset purchasing with 100% liquidity safety.
                    </div>
                  </CardContent>
                </Card>

                <Card variant="default">
                  <CardHeader>
                    <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-400">Aging Invoices & Receivables</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-xs font-medium">
                      <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl">
                        <span className="text-[9px] uppercase font-bold text-slate-400">Outstanding Payables</span>
                        <h5 className="text-lg font-black font-mono mt-1 text-slate-900 dark:text-white">
                          ₹{metrics.outstandingPayments.toLocaleString()}
                        </h5>
                        <p className="text-[10px] text-slate-400 mt-1">Settlement due in 15 days</p>
                      </div>

                      <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl">
                        <span className="text-[9px] uppercase font-bold text-slate-400">Client Outstanding Receivables</span>
                        <h5 className="text-lg font-black font-mono mt-1 text-slate-900 dark:text-white">
                          ₹{metrics.outstandingReceivables.toLocaleString()}
                        </h5>
                        <p className="text-[10px] text-slate-400 mt-1">3 Accounts frozen</p>
                      </div>
                    </div>

                    <Button 
                      variant="default"
                      className="w-full h-10 text-xs font-black bg-blue-600 hover:bg-blue-700 text-white border-0 mt-2"
                      onClick={() => {
                        showToast('Dunning Logs Sent', 'Emailed reminder balance ledger reports to delinquent accounts.', 'success');
                      }}
                    >
                      Trigger Automated Balance Recovery
                    </Button>
                  </CardContent>
                </Card>
              </>
            )}

            {/* INVENTORY INTELLIGENCE */}
            {intelTab === 'Inventory' && (
              <>
                <Card variant="default">
                  <CardHeader>
                    <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-400">Asset Velocity & Dead Stock</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl flex items-center justify-between border border-slate-150 dark:border-slate-800">
                      <div>
                        <h4 className="text-[10px] font-extrabold uppercase text-slate-400 leading-tight">Dead Stock Valuation</h4>
                        <p className="text-xl font-mono font-black text-rose-500 mt-1">
                          ₹{metrics.deadStockValuation.toLocaleString()}
                        </p>
                      </div>
                      <Badge variant="error">{metrics.deadStockCount} SKUs Locked</Badge>
                    </div>

                    <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl flex items-center justify-between border border-slate-150 dark:border-slate-800">
                      <div>
                        <h4 className="text-[10px] font-extrabold uppercase text-slate-400 leading-tight">Fast-Moving SKU Count</h4>
                        <p className="text-xl font-mono font-black text-emerald-500 mt-1">
                          42 Product Lines
                        </p>
                      </div>
                      <Badge variant="success">Steady Volume</Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card variant="default" className="flex flex-col justify-between">
                  <CardHeader>
                    <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-400">Dead Stock List (Capital Compress)</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 max-h-[220px] overflow-y-auto">
                    <table className="w-full text-left text-xs border-collapse font-medium">
                      <thead className="bg-slate-50 dark:bg-slate-900 uppercase font-black text-[9px] text-slate-400">
                        <tr>
                          <th className="p-3 pl-6">SKU ID</th>
                          <th className="p-3">Product Name</th>
                          <th className="p-3 pr-6 text-right">Cost Value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-900/60">
                        {metrics.deadStockItems.slice(0, 4).map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                            <td className="p-3 pl-6 font-mono font-bold text-slate-400">{p.id}</td>
                            <td className="p-3 font-bold text-slate-800 dark:text-slate-100">{p.name}</td>
                            <td className="p-3 pr-6 text-right font-bold text-slate-900 dark:text-white">₹{p.price * p.stock}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </CardContent>
                </Card>
              </>
            )}

            {/* CUSTOMER INTELLIGENCE */}
            {intelTab === 'Customer' && (
              <>
                <Card variant="default">
                  <CardHeader>
                    <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-400">CRM Segment & Retention</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl text-center">
                        <span className="text-[9px] uppercase font-bold text-slate-400">Active Distributors</span>
                        <h5 className="text-lg font-black font-mono text-emerald-500 mt-1">{metrics.activeCustomers}</h5>
                        <span className="text-[10px] text-slate-400">Regular invoicing active</span>
                      </div>

                      <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl text-center">
                        <span className="text-[9px] uppercase font-bold text-slate-400">Churn Probability</span>
                        <h5 className="text-lg font-black font-mono text-rose-500 mt-1">4.2%</h5>
                        <span className="text-[10px] text-slate-400">Below standard index</span>
                      </div>
                    </div>

                    <div className="text-xs bg-slate-50 dark:bg-slate-900 p-3 rounded-lg border border-slate-100 dark:border-slate-900 font-medium leading-relaxed">
                      💡 **AI Up-sell Finder**:Sai Enterprises 02 client frequently orders packaging polymers. Suggest direct bulk discounts on premium hardwares to double average cart volume.
                    </div>
                  </CardContent>
                </Card>

                <Card variant="default">
                  <CardHeader>
                    <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-400">Customer Segments (RFM Analysis)</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { name: 'VIP Champions', pct: '24%', count: '48 distributors', color: 'bg-emerald-500' },
                      { name: 'Loyal Mid-tier', pct: '48%', count: '96 business accounts', color: 'bg-blue-500' },
                      { name: 'Needs Attention', pct: '18%', count: '36 retailers', color: 'bg-amber-500' },
                      { name: 'At Risk / Inactive', pct: '10%', count: '20 partners', color: 'bg-rose-500' }
                    ].map((seg, idx) => (
                      <div key={idx} className="space-y-1.5 text-xs font-medium">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-700 dark:text-slate-300 font-bold">{seg.name}</span>
                          <span className="font-mono text-slate-400">{seg.count} ({seg.pct})</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-900 h-1.5 rounded-full overflow-hidden">
                          <div className={`${seg.color} h-1.5`} style={{ width: seg.pct }}></div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </>
            )}

            {/* EMPLOYEE INTELLIGENCE */}
            {intelTab === 'Employee' && (
              <>
                <Card variant="default">
                  <CardHeader>
                    <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-400">Fulfillment Performance</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl flex items-center justify-between border border-slate-150 dark:border-slate-800">
                      <div>
                        <h4 className="text-[10px] font-extrabold uppercase text-slate-400 leading-tight">Average Workforce Attendance</h4>
                        <p className="text-xl font-mono font-black text-slate-900 dark:text-white mt-1">
                          {metrics.avgAttendance}%
                        </p>
                      </div>
                      <Badge variant="success">Fully Compliant</Badge>
                    </div>

                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl flex items-center justify-between border border-slate-150 dark:border-slate-800">
                      <div>
                        <h4 className="text-[10px] font-extrabold uppercase text-slate-400 leading-tight">Staff Under Burnout / Attrition risk</h4>
                        <p className="text-xl font-mono font-black text-rose-500 mt-1">
                          {metrics.attritionRiskCount} Employees
                        </p>
                      </div>
                      <Badge variant="warning">Monitor closely</Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card variant="default">
                  <CardHeader>
                    <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-400">Productivity and Training Gaps</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 text-xs font-medium leading-normal text-slate-600 dark:text-slate-400">
                    <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl space-y-2">
                      <h5 className="font-bold text-slate-900 dark:text-white">AI Identified Resource Training Gaps:</h5>
                      <p>• Logistics Crew requires QR scanner terminal optimization tutorials.</p>
                      <p>• Finance desk requires upcoming Bihar state input tax credit policy briefs.</p>
                    </div>

                    <Button 
                      variant="default" 
                      className="w-full h-10 text-xs font-black bg-blue-600 hover:bg-blue-700 border-0 text-white"
                      onClick={() => {
                        showToast('Training Slates Queued', 'Scheduled QR scanner policy training modules in HR task registry.', 'success');
                      }}
                    >
                      Disseminate Training Slates
                    </Button>
                  </CardContent>
                </Card>
              </>
            )}

            {/* SUPPLIER INTELLIGENCE */}
            {intelTab === 'Supplier' && (
              <>
                <Card variant="default">
                  <CardHeader>
                    <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-400">Vendor Compliance & Ratings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl flex items-center justify-between border border-slate-150 dark:border-slate-800">
                      <div>
                        <h4 className="text-[10px] font-extrabold uppercase text-slate-400 leading-tight">Average Supplier Delivery Rating</h4>
                        <p className="text-xl font-mono font-black text-slate-900 dark:text-white mt-1">
                          92.4 / 100
                        </p>
                      </div>
                      <Badge variant="success">High Integrity</Badge>
                    </div>

                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl flex items-center justify-between border border-slate-150 dark:border-slate-800">
                      <div>
                        <h4 className="text-[10px] font-extrabold uppercase text-slate-400 leading-tight">GST Invoice Verification Rate</h4>
                        <p className="text-xl font-mono font-black text-emerald-500 mt-1">
                          100.0% Compliant
                        </p>
                      </div>
                      <Badge variant="success">Locked</Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card variant="default">
                  <CardHeader>
                    <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-400">Supplier Price Shifts & Optimization</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 text-xs font-medium text-slate-600 dark:text-slate-400">
                    <p>• Packaging polymer prices rose 4.2% across Delhi manufacturers.</p>
                    <p>• Standard bulk restocks can be redirected to Gujarat Supplier 08 to save ₹12,000 monthly.</p>
                    
                    <div className="bg-emerald-500/5 p-3 rounded-lg border border-emerald-500/10 text-slate-800 dark:text-slate-200 font-bold leading-normal">
                      💡 AI Auto-Dispatched: Redirected 3 bulk GIDC GSTR orders to highest-rated, lowest-tariff vendor partners.
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

          </div>

        </div>
      )}

      {/* ==========================================
          TAB CONTENT - AI CHAT ASSISTANT
          ========================================== */}
      {activeTab === 'chat' && (
        <Card variant="glass" className="h-[calc(100vh-16rem)] flex flex-col justify-between">
          <CardHeader className="pb-3 border-b border-slate-150 dark:border-slate-900 flex flex-row justify-between items-center">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-500" />
              <div>
                <CardTitle className="text-xs font-black uppercase tracking-wider">Bharat AI Executive Assistant</CardTitle>
                <CardDescription className="text-[10px]">Ask direct questions regarding dead stock, safety thresholds, compliance ratios or cash flows</CardDescription>
              </div>
            </div>
            <Badge variant="success">Online</Badge>
          </CardHeader>
          
          {/* Chat Messages Body */}
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col">
            {chatMessages.map((msg, i) => (
              <div 
                key={i} 
                className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed font-medium flex flex-col gap-2 ${
                  msg.sender === 'user' 
                    ? 'bg-blue-600 text-white self-end rounded-br-none' 
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-850 dark:text-slate-200 self-start rounded-bl-none border border-slate-200/40 dark:border-slate-800/80'
                }`}
              >
                <div>{msg.text}</div>
                
                {/* Embedded dynamic graph if chartType was flagged */}
                {msg.chartType && (
                  <div className="mt-3 p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-150 dark:border-slate-850 text-slate-900 dark:text-white max-w-sm">
                    <span className="text-[9px] uppercase font-bold text-blue-500 tracking-wider">Quick Visual Projection</span>
                    <div className="h-28 mt-2 flex items-end gap-2.5 pt-4">
                      {msg.chartType === 'sales' && [40, 55, 62, 50, 78, 92].map((h, idx) => (
                        <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                          <div className="bg-blue-500 w-full rounded-t" style={{ height: `${h}%` }}></div>
                          <span className="text-[8px] font-bold text-slate-400">M{idx + 1}</span>
                        </div>
                      ))}
                      {msg.chartType === 'inventory' && [80, 72, 60, 41, 32, 12].map((h, idx) => (
                        <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                          <div className="bg-orange-500 w-full rounded-t" style={{ height: `${h}%` }}></div>
                          <span className="text-[8px] font-bold text-slate-400">W{idx + 1}</span>
                        </div>
                      ))}
                      {msg.chartType === 'health' && [75, 78, 81, 84, 82, metrics.computedHealthScore].map((h, idx) => (
                        <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                          <div className="bg-emerald-500 w-full rounded-t" style={{ height: `${h}%` }}></div>
                          <span className="text-[8px] font-bold text-slate-400">T{idx + 1}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <span className={`text-[9px] self-end mt-1 ${msg.sender === 'user' ? 'text-blue-200' : 'text-slate-400'}`}>{msg.time}</span>
              </div>
            ))}
            {chatLoading && (
              <div className="bg-slate-100 dark:bg-slate-900 text-slate-400 p-3 rounded-2xl text-xs self-start flex items-center gap-2 animate-pulse">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>AI analyzing transacting buffers...</span>
              </div>
            )}
          </CardContent>

          {/* Quick Prompts footer */}
          <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto border-t border-slate-100 dark:border-slate-900 pt-3">
            {sampleQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => handleChatSend(q)}
                className="cursor-pointer whitespace-nowrap px-3 py-1.5 bg-slate-50 dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-950/20 border border-slate-200/60 dark:border-slate-800 text-[10px] font-extrabold rounded-lg text-slate-700 dark:text-slate-300 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Chat Send Input */}
          <div className="p-4 flex gap-2 border-t border-slate-150 dark:border-slate-900 bg-white dark:bg-slate-950 rounded-b-2xl">
            <input 
              type="text" 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleChatSend(chatInput)}
              placeholder="Ask anything about ERP balances or dispatch assets..."
              className="flex-1 outline-none border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white bg-transparent"
            />
            <Button 
              onClick={() => handleChatSend(chatInput)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-black h-11 w-11 flex items-center justify-center p-0 rounded-xl border-0"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      )}

      {/* ==========================================
          TAB CONTENT - EXECUTIVE REPORTS
          ========================================== */}
      {activeTab === 'reports' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* SELECT REPORT GROUP */}
          <Card variant="default" className="lg:col-span-4 h-fit">
            <CardHeader className="pb-2 border-b border-slate-100 dark:border-slate-900">
              <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-400">Select Document Type</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 p-3">
              {[
                { type: 'Executive', label: 'Executive Operations Summary' },
                { type: 'AI Insights', label: 'AI Cognitive Insights Feed' },
                { type: 'Forecast', label: 'Forecasting Projections Report' },
                { type: 'Health', label: 'Balanced Scorecard Health' },
                { type: 'Sub-ledger', label: 'Sub-ledger Audit Summary' }
              ].map((rep) => (
                <button
                  key={rep.type}
                  onClick={() => setSelectedReport(rep.type as ReportType)}
                  className={`w-full text-left p-3 rounded-lg text-xs font-black border transition-colors cursor-pointer ${selectedReport === rep.type ? 'bg-blue-600 border-blue-600 text-white shadow-xs' : 'bg-slate-50 dark:bg-slate-900 border-slate-150 dark:border-slate-850 text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-850'}`}
                >
                  {rep.label}
                </button>
              ))}
            </CardContent>
          </Card>

          {/* REPORT PREVIEW AND ACTIONS */}
          <Card variant="glass" className="lg:col-span-8 flex flex-col justify-between min-h-[500px]">
            <CardHeader className="border-b border-slate-150 dark:border-slate-900 pb-4 flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle className="text-xs font-black uppercase tracking-wider text-blue-600">Document Live Preview</CardTitle>
                <CardDescription className="text-[10px]">Verify compiled journal metrics before committing official system exports</CardDescription>
              </div>
              
              <div className="flex gap-1.5">
                <Button 
                  variant="borderless" 
                  size="sm" 
                  className="h-8 border border-slate-200 dark:border-slate-800 text-[10.5px] px-2.5 font-bold flex items-center gap-1.5"
                  onClick={handlePrint}
                >
                  <Printer className="w-3.5 h-3.5" /> <span>Print</span>
                </Button>
                
                <Button 
                  variant="default" 
                  size="sm" 
                  className="h-8 bg-blue-600 hover:bg-blue-700 border-0 text-white text-[10.5px] px-3 font-bold flex items-center gap-1.5"
                  onClick={() => handleReportDownload('excel')}
                >
                  <Download className="w-3.5 h-3.5" /> <span>Export CSV</span>
                </Button>
              </div>
            </CardHeader>
            
            <CardContent className="p-8 flex-1 bg-white text-slate-950 font-serif leading-relaxed dark:bg-slate-950 dark:text-white border-b border-slate-100 dark:border-slate-900">
              
              {/* PRINT PREVIEW BOUNDARY */}
              <div className="space-y-6">
                
                <div className="border-b-2 border-slate-900 dark:border-white pb-4 flex justify-between items-start">
                  <div>
                    <h2 className="text-lg font-extrabold tracking-tight font-sans uppercase">
                      {generatedReportContent.title}
                    </h2>
                    <p className="text-[10px] font-mono text-slate-500 mt-1 uppercase tracking-widest">
                      Author: {generatedReportContent.author}
                    </p>
                  </div>
                  <div className="text-right text-[10px] font-mono text-slate-500 uppercase">
                    <div>Date: {generatedReportContent.date}</div>
                    <div>Scope: {generatedReportContent.scope}</div>
                  </div>
                </div>

                {/* Table details */}
                <table className="w-full text-left text-xs font-sans border-collapse">
                  <thead>
                    <tr className="border-b border-slate-300 dark:border-slate-800 font-extrabold text-[10px] uppercase tracking-wider">
                      <th className="py-2">Metric Metric</th>
                      <th className="py-2">Calculated Value</th>
                      <th className="py-2 pr-4 text-right">Notes & Audit Markers</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                    {generatedReportContent.lines.map((ln, idx) => (
                      <tr key={idx} className="font-medium text-slate-700 dark:text-slate-300">
                        <td className="py-3 font-bold text-slate-900 dark:text-white">{ln[0]}</td>
                        <td className="py-3 font-mono font-bold text-blue-600 dark:text-blue-400">{ln[1]}</td>
                        <td className="py-3 pr-4 text-right">{ln[2]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Director Signoff block */}
                <div className="pt-6 border-t border-slate-200 dark:border-slate-800 text-xs">
                  <h4 className="font-sans font-extrabold text-[10px] uppercase text-slate-400 tracking-wider">Cognitive Audit Summary</h4>
                  <p className="mt-2 text-slate-600 dark:text-slate-400 italic">
                    "{generatedReportContent.summary}"
                  </p>
                </div>

              </div>

            </CardContent>
          </Card>

        </div>
      )}

    </div>
  );
};
