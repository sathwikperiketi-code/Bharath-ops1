import React, { useState, useMemo } from 'react';
import { useInventory, Product, LedgerEntry } from '../../context/InventoryContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useToast } from '../ui/Toast';
import {
  Download, FileSpreadsheet, FileText, CheckCircle, Search, BarChart3,
  TrendingDown, ShieldAlert, Layers, ArrowUpRight, ArrowDownLeft
} from 'lucide-react';

export const InteractiveReports: React.FC = () => {
  const { products, ledger, warehouses, showToast } = useInventory();

  const [activeReport, setActiveReport] = useState<'ledger' | 'expiry' | 'abc' | 'movement'>('ledger');
  const [searchLedger, setSearchLedger] = useState('');

  // ========================================================
  // CORE HELPER: REAL CLIENT-SIDE CSV EXPORT GENERATOR
  // ========================================================
  const triggerCSVDownload = (filename: string, headers: string[], rows: any[][]) => {
    try {
      const csvContent = [
        headers.join(','),
        ...rows.map((row) =>
          row.map((val) => `"${String(val ?? '').replace(/"/g, '""')}"`).join(',')
        )
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      showToast('Export Completed', `Spreadsheet "${filename}" downloaded.`, 'success');
    } catch (e) {
      console.error('CSV compilation failed:', e);
      showToast('Export Failed', 'Internal browser error generating CSV file.', 'error');
    }
  };

  // ========================================================
  // REPORT 1: STOCK LEDGER FILTER & PREP
  // ========================================================
  const filteredLedger = useMemo(() => {
    return ledger.filter(
      (l) =>
        l.productName.toLowerCase().includes(searchLedger.toLowerCase()) ||
        l.sku.toLowerCase().includes(searchLedger.toLowerCase()) ||
        l.productId.includes(searchLedger)
    );
  }, [ledger, searchLedger]);

  const exportStockLedgerCSV = () => {
    const headers = ['Ledger ID', 'Product ID', 'Product Name', 'SKU', 'Movement Type', 'Quantity', 'Prev Stock', 'New Stock', 'Warehouse', 'Details', 'Timestamp'];
    const rows = ledger.map((l) => [
      l.id,
      l.productId,
      l.productName,
      l.sku,
      l.type,
      l.quantity,
      l.previousStock,
      l.newStock,
      l.warehouseId,
      l.details,
      l.timestamp
    ]);
    triggerCSVDownload(`Bharat_ERP_Stock_Ledger_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
  };

  // ========================================================
  // REPORT 2: EXPIRY AUDITS REPORT
  // ========================================================
  const expiryAudits = useMemo(() => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);
    const thirtyDaysStr = thirtyDaysLater.toISOString().split('T')[0];

    const ninetyDaysLater = new Date();
    ninetyDaysLater.setDate(ninetyDaysLater.getDate() + 90);
    const ninetyDaysStr = ninetyDaysLater.toISOString().split('T')[0];

    return products.map((p) => {
      let risk: 'Critical' | 'Warning' | 'Healthy' = 'Healthy';
      if (p.expiryDate < todayStr) risk = 'Critical';
      else if (p.expiryDate <= thirtyDaysStr) risk = 'Critical';
      else if (p.expiryDate <= ninetyDaysStr) risk = 'Warning';

      return {
        product: p,
        risk
      };
    }).filter((x) => x.risk !== 'Healthy');
  }, [products]);

  const exportExpiryReportCSV = () => {
    const headers = ['Product ID', 'Product Name', 'SKU', 'Batch Number', 'Expiry Date', 'Current Stock', 'Risk Level', 'Rack Position'];
    const rows = expiryAudits.map((item) => [
      item.product.id,
      item.product.name,
      item.product.sku,
      item.product.batchNumber,
      item.product.expiryDate,
      item.product.stock,
      item.risk,
      `${item.product.rackNumber || ''} / ${item.product.shelfNumber || ''}`
    ]);
    triggerCSVDownload(`Bharat_ERP_Expiry_Risk_Audit_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
  };

  // ========================================================
  // REPORT 3: VELOCITY / DEAD & FAST-MOVING REPORT
  // ========================================================
  const velocityReport = useMemo(() => {
    // Fast moving: items with low stock relative to safety buffers or high volume
    // Dead stock: items with zero or extremely low stock velocity over 90 days (simulated)
    const fastMoving = products.filter((p) => p.stock < p.minStock).slice(0, 8);
    const deadStock = products.filter((p) => p.stock > p.reorderLevel * 1.5).slice(0, 8);

    return { fastMoving, deadStock };
  }, [products]);

  const exportVelocityCSV = () => {
    const headers = ['Product ID', 'Product Name', 'SKU', 'Velocity Category', 'Current Stock', 'Safety Level', 'MRP Value (₹)'];
    const rows: any[][] = [];
    
    velocityReport.fastMoving.forEach((p) => {
      rows.push([p.id, p.name, p.sku, 'FAST-MOVING (REPLENISH)', p.stock, p.minStock, p.mrp]);
    });
    velocityReport.deadStock.forEach((p) => {
      rows.push([p.id, p.name, p.sku, 'DEAD STOCK (OVERSTOCK)', p.stock, p.minStock, p.mrp]);
    });

    triggerCSVDownload(`Bharat_ERP_Material_Velocity_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
  };

  // ========================================================
  // REPORT 4: DYNAMIC ABC CLASSIFICATION LEDGER
  // ========================================================
  const abcReport = useMemo(() => {
    const sorted = [...products].sort((a, b) => (b.stock * b.cost) - (a.stock * a.cost));
    const grandSum = sorted.reduce((sum, p) => sum + p.stock * p.cost, 0);

    let runningSum = 0;
    return sorted.map((p) => {
      runningSum += p.stock * p.cost;
      const pct = grandSum > 0 ? (runningSum / grandSum) * 100 : 100;
      let classification: 'A' | 'B' | 'C' = 'C';
      if (pct <= 70) classification = 'A';
      else if (pct <= 90) classification = 'B';

      return {
        product: p,
        class: classification,
        value: p.stock * p.cost,
        pctOfTotal: grandSum > 0 ? ((p.stock * p.cost) / grandSum) * 100 : 0
      };
    });
  }, [products]);

  const exportAbcCSV = () => {
    const headers = ['Product Name', 'SKU', 'Class Category', 'Stock Units', 'Unit Cost (₹)', 'Total Holding Value (₹)', 'Share (%)'];
    const rows = abcReport.map((item) => [
      item.product.name,
      item.product.sku,
      item.class,
      item.product.stock,
      item.product.cost,
      item.value,
      item.pctOfTotal.toFixed(2)
    ]);
    triggerCSVDownload(`Bharat_ERP_ABC_Classification_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Report selectors */}
      <div className="flex border-b border-slate-150 dark:border-slate-850 overflow-x-auto gap-2">
        <button
          onClick={() => setActiveReport('ledger')}
          className={`cursor-pointer pb-2 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
            activeReport === 'ledger'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Compliance Ledger Trail
        </button>
        <button
          onClick={() => setActiveReport('expiry')}
          className={`cursor-pointer pb-2 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
            activeReport === 'expiry'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Expiry Audit Reports ({expiryAudits.length})
        </button>
        <button
          onClick={() => setActiveReport('movement')}
          className={`cursor-pointer pb-2 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
            activeReport === 'movement'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Material Velocity Analysis
        </button>
        <button
          onClick={() => setActiveReport('abc')}
          className={`cursor-pointer pb-2 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
            activeReport === 'abc'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          ABC Stratification
        </button>
      </div>

      {/* REPORT VIEWS PORTAL */}
      <div>
        
        {/* VIEW 1: COMPLIANCE LEDGER */}
        {activeReport === 'ledger' && (
          <Card variant="default">
            <CardHeader className="flex flex-row flex-wrap gap-4 items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3">
              <div>
                <CardTitle className="text-xs">Statutory Book Audits</CardTitle>
                <CardDescription className="text-[9px]">Historical ledger changes compiled matching GST and GAAP accounting protocols</CardDescription>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 h-8">
                  <Search className="w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchLedger}
                    onChange={(e) => setSearchLedger(e.target.value)}
                    placeholder="Search ledger SKU..."
                    className="bg-transparent text-[10px] outline-none text-slate-900 dark:text-white"
                  />
                </div>
                
                <Button size="sm" className="h-8 text-[10px]" onClick={exportStockLedgerCSV}>
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  Export CSV Ledger
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left text-xs font-medium border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-150 text-[10px] text-slate-400 uppercase tracking-widest bg-slate-50/50 dark:bg-slate-900/45">
                    <th className="py-2.5 px-4">Ledger ID</th>
                    <th className="py-2.5">Product Name</th>
                    <th className="py-2.5">SKU</th>
                    <th className="py-2.5 text-center">Type</th>
                    <th className="py-2.5 text-center">Qty</th>
                    <th className="py-2.5 text-center">New Balance</th>
                    <th className="py-2.5">Event Details</th>
                    <th className="py-2.5 px-4 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLedger.length > 0 ? (
                    filteredLedger.map((l) => {
                      const isIn = l.type === 'Inward';
                      const isOut = l.type === 'Outward';
                      const isTransfer = l.type === 'Transfer';
                      
                      return (
                        <tr key={l.id} className="border-b border-slate-100 text-slate-700 dark:text-slate-300">
                          <td className="py-3 px-4 font-mono text-[10px]">{l.id}</td>
                          <td className="py-3 font-semibold text-slate-900 dark:text-white truncate max-w-[160px]">{l.productName}</td>
                          <td className="py-3 font-mono text-[10px]">{l.sku}</td>
                          <td className="py-3 text-center">
                            <Badge variant={isIn ? 'success' : isOut ? 'error' : isTransfer ? 'info' : 'warning'} className="text-[8px] py-0 scale-90">
                              {l.type}
                            </Badge>
                          </td>
                          <td className="py-3 text-center font-mono font-bold text-slate-950 dark:text-white">{l.quantity}</td>
                          <td className="py-3 text-center font-mono">{l.newStock}</td>
                          <td className="py-3 text-[10px] text-slate-550 max-w-[200px] truncate leading-normal" title={l.details}>{l.details}</td>
                          <td className="py-3 px-4 text-right font-mono text-[9px] text-slate-450">{new Date(l.timestamp).toLocaleTimeString('en-IN')}</td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400 font-medium">
                        No historical stock adjustments logged. Try performing a GRN inward or a barcode sales checkout!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}

        {/* VIEW 2: EXPIRY RISK AUDITS */}
        {activeReport === 'expiry' && (
          <Card variant="default">
            <CardHeader className="flex flex-row flex-wrap gap-4 items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3">
              <div>
                <CardTitle className="text-xs">Expiry Risk Warning Ledger</CardTitle>
                <CardDescription className="text-[9px]">Batches expiring in under 90 days flagged for liquidations or redistributions</CardDescription>
              </div>
              <Button size="sm" className="h-8 text-[10px]" onClick={exportExpiryReportCSV}>
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Export Expiry CSV
              </Button>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left text-xs font-medium border-collapse min-w-[650px]">
                <thead>
                  <tr className="border-b border-slate-150 text-[10px] text-slate-400 uppercase tracking-widest bg-slate-50/50 dark:bg-slate-900/45">
                    <th className="py-2.5 px-4">Product Catalog Name</th>
                    <th className="py-2.5">SKU</th>
                    <th className="py-2.5 font-mono">Batch Code</th>
                    <th className="py-2.5 text-center">Expiry Date</th>
                    <th className="py-2.5 text-center">Remaining Stock</th>
                    <th className="py-2.5 text-center">Holdings Value (MRP)</th>
                    <th className="py-2.5 px-4 text-right">Risk Level</th>
                  </tr>
                </thead>
                <tbody>
                  {expiryAudits.length > 0 ? (
                    expiryAudits.map((item, idx) => (
                      <tr key={idx} className="border-b border-slate-100 text-slate-700 dark:text-slate-300">
                        <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white leading-normal">{item.product.name}</td>
                        <td className="py-3 font-mono text-[10px]">{item.product.sku}</td>
                        <td className="py-3 font-mono text-[10px]">{item.product.batchNumber}</td>
                        <td className="py-3 text-center font-mono text-rose-500 font-bold">{item.product.expiryDate}</td>
                        <td className="py-3 text-center font-mono text-slate-950 dark:text-white">{item.product.stock}</td>
                        <td className="py-3 text-center font-mono">₹{(item.product.stock * item.product.mrp).toLocaleString('en-IN')}</td>
                        <td className="py-3 px-4 text-right">
                          <Badge variant={item.risk === 'Critical' ? 'error' : 'warning'} className="text-[8px] py-0 font-bold uppercase">
                            {item.risk} Risk
                          </Badge>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400 font-medium">
                        Excellent! No stock items matching high-risk expiries cataloged.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}

        {/* VIEW 3: VELOCITY / DEAD STOCK & FAST-MOVING */}
        {activeReport === 'movement' && (
          <div className="space-y-6">
            <div className="flex justify-end">
              <Button size="sm" onClick={exportVelocityCSV}>
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Export Velocity Report
              </Button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Fast Moving */}
              <Card variant="default">
                <CardHeader className="bg-emerald-500/5 border-b border-slate-100 dark:border-slate-900 pb-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-xs text-emerald-600 dark:text-emerald-400">Fast Moving (Restock Alert)</CardTitle>
                      <CardDescription className="text-[9px]">High velocity lines below safety stock limits</CardDescription>
                    </div>
                    <Badge variant="success">FMCG Lead</Badge>
                  </div>
                </CardHeader>
                <CardContent className="divide-y divide-slate-100 dark:divide-slate-900 p-0 text-left">
                  {velocityReport.fastMoving.map((p) => (
                    <div key={p.id} className="p-3.5 flex justify-between items-center text-xs font-semibold">
                      <div className="truncate pr-2">
                        <span className="block text-slate-900 dark:text-white truncate">{p.name}</span>
                        <span className="block text-[10px] text-slate-400">SKU: {p.sku} | Unit: {p.unit}</span>
                      </div>
                      <div className="text-right whitespace-nowrap">
                        <span className="block text-rose-500 font-mono font-bold">Only {p.stock} Units</span>
                        <span className="block text-[9px] text-slate-400 font-mono">Limit: {p.minStock}</span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Overstocked / Dead stock */}
              <Card variant="default">
                <CardHeader className="bg-rose-500/5 border-b border-slate-100 dark:border-slate-900 pb-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-xs text-rose-600 dark:text-rose-400">Overstocked Nodes (LIFO Audits)</CardTitle>
                      <CardDescription className="text-[9px]">Slow moving materials locking capital reserves</CardDescription>
                    </div>
                    <Badge variant="error">LIFO Hold</Badge>
                  </div>
                </CardHeader>
                <CardContent className="divide-y divide-slate-100 dark:divide-slate-900 p-0 text-left">
                  {velocityReport.deadStock.map((p) => (
                    <div key={p.id} className="p-3.5 flex justify-between items-center text-xs font-semibold">
                      <div className="truncate pr-2">
                        <span className="block text-slate-900 dark:text-white truncate">{p.name}</span>
                        <span className="block text-[10px] text-slate-400">SKU: {p.sku} | Unit: {p.unit}</span>
                      </div>
                      <div className="text-right whitespace-nowrap">
                        <span className="block text-blue-500 font-mono font-bold">{p.stock} Units</span>
                        <span className="block text-[9px] text-slate-400 font-mono">Value: ₹{(p.stock * p.cost).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* VIEW 4: ABC CLASSIFICATION LEDGER */}
        {activeReport === 'abc' && (
          <Card variant="default">
            <CardHeader className="flex flex-row flex-wrap gap-4 items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3">
              <div>
                <CardTitle className="text-xs">ABC Classification Share Table</CardTitle>
                <CardDescription className="text-[9px]">Audit stratification ranking products by total capital share</CardDescription>
              </div>
              <Button size="sm" className="h-8 text-[10px]" onClick={exportAbcCSV}>
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Export ABC Share CSV
              </Button>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto max-h-[450px] overflow-y-auto">
              <table className="w-full text-left text-xs font-medium border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-150 text-[10px] text-slate-400 uppercase tracking-widest bg-slate-50/50 dark:bg-slate-900/45 sticky top-0 z-10">
                    <th className="py-2.5 px-4">Class</th>
                    <th className="py-2.5">Product catalog Name</th>
                    <th className="py-2.5">SKU</th>
                    <th className="py-2.5 text-center">Unit Cost (₹)</th>
                    <th className="py-2.5 text-center font-mono">Stock Units</th>
                    <th className="py-2.5 text-center">Capital Value (₹)</th>
                    <th className="py-2.5 px-4 text-right">Holdings Share</th>
                  </tr>
                </thead>
                <tbody>
                  {abcReport.slice(0, 30).map((item, idx) => (
                    <tr key={idx} className="border-b border-slate-100 text-slate-700 dark:text-slate-300">
                      <td className="py-3 px-4">
                        <Badge variant={item.class === 'A' ? 'error' : item.class === 'B' ? 'info' : 'success'} className="font-mono text-[9px] py-0 scale-90">
                          Class {item.class}
                        </Badge>
                      </td>
                      <td className="py-3 font-semibold text-slate-900 dark:text-white leading-normal truncate max-w-[200px]">{item.product.name}</td>
                      <td className="py-3 font-mono text-[10px]">{item.product.sku}</td>
                      <td className="py-3 text-center font-mono">₹{item.product.cost}</td>
                      <td className="py-3 text-center font-mono">{item.product.stock}</td>
                      <td className="py-3 text-center font-mono font-bold text-slate-950 dark:text-white">₹{item.value.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-600 dark:text-slate-400">{item.pctOfTotal.toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}

      </div>

    </div>
  );
};
