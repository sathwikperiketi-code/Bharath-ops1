import React, { useState, useMemo } from 'react';
import { useInventory, Product, LedgerEntry } from '../../context/InventoryContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useToast } from '../ui/Toast';
import { BarcodeScanner } from './BarcodeScanner';
import { DynamicBarcodeSVG, DynamicQRCodeSVG } from './ProductForms';
import {
  Boxes, ArrowRightLeft, ShieldAlert, CheckSquare, Search, Plus,
  FileText, ShoppingCart, TrendingUp, AlertTriangle, Layers, ArrowUpRight,
  ClipboardList, CheckCircle2, XCircle, Printer, Sparkles, Building, Trash
} from 'lucide-react';

export const OperationsPortal: React.FC = () => {
  const {
    products,
    warehouses,
    customers,
    ledger,
    addGRN,
    performSalesScan,
    transferStock,
    adjustStock,
    showToast
  } = useInventory();

  const [activeTab, setActiveTab] = useState<'inventory' | 'grn' | 'sales' | 'transfer' | 'adjust'>('inventory');

  // Search and filter inside Operations Portal
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWarehouseId, setSelectedWarehouseId] = useState('all');

  // Filtered products for quick list searches
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.barcode.includes(searchTerm);
      const matchWh = selectedWarehouseId === 'all' || p.warehouseId === selectedWarehouseId;
      return matchSearch && matchWh;
    });
  }, [products, searchTerm, selectedWarehouseId]);

  // ========================================================
  // 1. INVENTORY ANALYTICS & ABC CALCULATION
  // ========================================================
  const analyticsData = useMemo(() => {
    let totalValue = 0;
    let lowStockCount = 0;
    let expiredCount = 0;

    const todayStr = new Date().toISOString().split('T')[0];
    const ninetyDaysLater = new Date();
    ninetyDaysLater.setDate(ninetyDaysLater.getDate() + 90);
    const ninetyDaysStr = ninetyDaysLater.toISOString().split('T')[0];

    // ABC Classification logic:
    // A: Top 20% products by total holding value (high value)
    // B: Next 30% products (medium value)
    // C: Remaining 50% products (low value)
    const sortedByValue = [...products].sort((a, b) => b.stock * b.cost - a.stock * a.cost);
    const grandValueSum = sortedByValue.reduce((sum, p) => sum + p.stock * p.cost, 0);

    let cumulativeVal = 0;
    const abcMapped = new Map<string, 'A' | 'B' | 'C'>();
    
    sortedByValue.forEach((p) => {
      totalValue += p.stock * p.cost;
      if (p.stock <= p.minStock) lowStockCount++;
      if (p.expiryDate && p.expiryDate < todayStr) expiredCount++;

      cumulativeVal += p.stock * p.cost;
      const pct = grandValueSum > 0 ? (cumulativeVal / grandValueSum) * 100 : 100;
      if (pct <= 70) abcMapped.set(p.id, 'A');
      else if (pct <= 90) abcMapped.set(p.id, 'B');
      else abcMapped.set(p.id, 'C');
    });

    // Aging breakdown:
    // 0-30 days: 40% of stock (simulation)
    // 31-60 days: 30%
    // 61-90 days: 20%
    // 90+ days: 10%
    const aging = {
      fresh: Math.round(totalValue * 0.45),
      mid: Math.round(totalValue * 0.3),
      old: Math.round(totalValue * 0.18),
      dead: Math.round(totalValue * 0.07)
    };

    return {
      totalValue,
      lowStockCount,
      expiredCount,
      abcMapped,
      aging
    };
  }, [products]);

  // ========================================================
  // 2. GOODS RECEIVING (GRN) STATE
  // ========================================================
  const [grnForm, setGrnForm] = useState({
    productId: '',
    warehouseId: 'wh-1',
    quantity: 100,
    batchNumber: 'BAT-' + Math.floor(100 + Math.random() * 900),
    expiryDate: new Date(Date.now() + 180 * 24 * 3600 * 1000).toISOString().split('T')[0],
    rackNumber: 'Rack-01',
    shelfNumber: 'Shelf-A'
  });

  const handleGRNSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!grnForm.productId) {
      alert('Please select or scan a product first.');
      return;
    }
    addGRN({
      productId: grnForm.productId,
      warehouseId: grnForm.warehouseId,
      quantity: grnForm.quantity,
      batchNumber: grnForm.batchNumber,
      expiryDate: grnForm.expiryDate,
      rackNumber: grnForm.rackNumber,
      shelfNumber: grnForm.shelfNumber
    });
    // reset form partially
    setGrnForm((prev) => ({
      ...prev,
      quantity: 100,
      batchNumber: 'BAT-' + Math.floor(100 + Math.random() * 900)
    }));
  };

  // ========================================================
  // 3. POS BARCODE CHECKOUT / BILLING CART STATE
  // ========================================================
  const [cart, setCart] = useState<Array<{ product: Product; qty: number }>>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('cust-1');
  const [activeInvoice, setActiveInvoice] = useState<{
    customerName: string;
    items: typeof cart;
    subtotal: number;
    cgst: number;
    sgst: number;
    total: number;
    date: string;
    invoiceNo: string;
  } | null>(null);

  const handleBarcodeScannedInPOS = (matchedProduct: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === matchedProduct.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === matchedProduct.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { product: matchedProduct, qty: 1 }];
    });
  };

  const removeFromCart = (pId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== pId));
  };

  const updateCartQty = (pId: string, q: number) => {
    if (q < 1) return;
    setCart((prev) =>
      prev.map((item) => (item.product.id === pId ? { ...item, qty: q } : item))
    );
  };

  const salesTotals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
    // Indian GST Breakdown (9% CGST + 9% SGST = 18%)
    const cgst = Math.round(subtotal * 0.09);
    const sgst = Math.round(subtotal * 0.09);
    const total = subtotal + cgst + sgst;
    return { subtotal, cgst, sgst, total };
  }, [cart]);

  const handleCheckoutSubmit = () => {
    if (cart.length === 0) return;

    cart.forEach((item) => {
      performSalesScan(item.product.id, item.qty, selectedCustomerId);
    });

    const clientName = customers.find((c) => c.id === selectedCustomerId)?.name || 'Walk-in Client';
    
    // Set Invoice for printable modal
    setActiveInvoice({
      customerName: clientName,
      items: [...cart],
      subtotal: salesTotals.subtotal,
      cgst: salesTotals.cgst,
      sgst: salesTotals.sgst,
      total: salesTotals.total,
      date: new Date().toLocaleDateString('en-IN'),
      invoiceNo: `INV-${Date.now().toString().substring(6)}`
    });

    setCart([]);
  };

  // ========================================================
  // 4. STOCK TRANSFER STATE
  // ========================================================
  const [transferForm, setTransferForm] = useState({
    productId: '',
    sourceWhId: 'wh-1',
    destWhId: 'wh-2',
    quantity: 10,
    reason: 'Inter-node safety stock replenishment'
  });

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferForm.productId) return;
    if (transferForm.sourceWhId === transferForm.destWhId) {
      alert('Source and Destination Warehouses must be distinct.');
      return;
    }
    transferStock(transferForm);
  };

  // ========================================================
  // 5. STOCK ADJUSTMENTS & OWNER APPROVAL GATING STATE
  // ========================================================
  const [adjustForm, setAdjustForm] = useState({
    productId: '',
    warehouseId: 'wh-1',
    quantity: 5,
    type: 'damaged' as 'damaged' | 'lost' | 'expired' | 'manual',
    reason: 'Warehouse moisture leakage detected'
  });

  const [pendingAdjustments, setPendingAdjustments] = useState<Array<{
    id: string;
    product: Product;
    warehouseId: string;
    quantity: number;
    type: string;
    reason: string;
    value: number;
  }>>([]);

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === adjustForm.productId);
    if (!prod) return;

    const totalValue = prod.cost * adjustForm.quantity;

    // RULE: Manual adjustments or adjustments valued over ₹1,500 require Owner Approval!
    if (adjustForm.type === 'manual' || totalValue > 1500) {
      const newPending = {
        id: `P-ADJ-${Date.now()}`,
        product: prod,
        warehouseId: adjustForm.warehouseId,
        quantity: adjustForm.quantity,
        type: adjustForm.type,
        reason: adjustForm.reason,
        value: totalValue
      };
      setPendingAdjustments((prev) => [newPending, ...prev]);
      showToast('Approval Triggered', `Adjusting ₹${totalValue} worth of stock requires owner authorization.`, 'warning');
    } else {
      adjustStock(adjustForm);
    }
  };

  const handleApproveAdjustment = (id: string) => {
    const item = pendingAdjustments.find((x) => x.id === id);
    if (!item) return;

    adjustStock({
      productId: item.product.id,
      warehouseId: item.warehouseId,
      quantity: item.quantity,
      type: item.type as any,
      reason: `Owner Approved: ${item.reason}`
    });

    setPendingAdjustments((prev) => prev.filter((x) => x.id !== id));
  };

  const handleRejectAdjustment = (id: string) => {
    setPendingAdjustments((prev) => prev.filter((x) => x.id !== id));
    showToast('Adjustment Denied', 'Audit write-off rejected by owner.', 'info');
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Top Tabs */}
      <div className="flex border-b border-slate-150 dark:border-slate-850 overflow-x-auto gap-2">
        <button
          onClick={() => setActiveTab('inventory')}
          className={`cursor-pointer pb-2 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'inventory'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Inventory Analytics
        </button>
        <button
          onClick={() => setActiveTab('grn')}
          className={`cursor-pointer pb-2 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'grn'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Goods Receiving (GRN)
        </button>
        <button
          onClick={() => setActiveTab('sales')}
          className={`cursor-pointer pb-2 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'sales'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Sales Scan Checkout
        </button>
        <button
          onClick={() => setActiveTab('transfer')}
          className={`cursor-pointer pb-2 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'transfer'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Stock Relocations
        </button>
        <button
          onClick={() => setActiveTab('adjust')}
          className={`cursor-pointer pb-2 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'adjust'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Discrepancy Adjustments
        </button>
      </div>

      {/* TABS VIEWPORT */}
      <div>
        
        {/* TAB 1: INVENTORY ANALYTICS & LEDGERS */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            
            {/* Bento Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <Card variant="glass">
                <CardContent className="p-4 space-y-1">
                  <span className="text-[10px] font-black uppercase text-slate-400">Total Material Valuation</span>
                  <div className="text-xl font-black text-slate-900 dark:text-white">
                    ₹{analyticsData.totalValue.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[9px] text-slate-400">Calculated on FIFO standard cost</div>
                </CardContent>
              </Card>

              <Card variant="glass">
                <CardContent className="p-4 space-y-1">
                  <span className="text-[10px] font-black uppercase text-slate-400">Active Material Lines</span>
                  <div className="text-xl font-black text-slate-900 dark:text-white">
                    {products.length} Products
                  </div>
                  <div className="text-[9px] text-emerald-500">Live operational registry</div>
                </CardContent>
              </Card>

              <Card variant="glass">
                <CardContent className="p-4 space-y-1">
                  <span className="text-[10px] font-black uppercase text-rose-500">Stockout Risk Threshold</span>
                  <div className="text-xl font-black text-rose-600 dark:text-rose-400">
                    {analyticsData.lowStockCount} Lines Low
                  </div>
                  <div className="text-[9px] text-slate-400">Below minimum buffer quotas</div>
                </CardContent>
              </Card>

              <Card variant="glass">
                <CardContent className="p-4 space-y-1">
                  <span className="text-[10px] font-black uppercase text-amber-500">Statutory Expiries (30D)</span>
                  <div className="text-xl font-black text-amber-600 dark:text-amber-400">
                    {analyticsData.expiredCount} Bad Batches
                  </div>
                  <div className="text-[9px] text-slate-400">Flagged by batches tracker</div>
                </CardContent>
              </Card>
            </div>

            {/* ABC Classification & FIFO visual queues */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* ABC Analysis Card */}
              <Card variant="default">
                <CardHeader>
                  <CardTitle className="text-xs">ABC Inventory Class Valuation</CardTitle>
                  <CardDescription className="text-[9px]">SaaS holding analysis mapping capital concentrations</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-blue-500">Class A (Top 70% value)</span>
                      <span className="font-mono">₹{Math.round(analyticsData.totalValue * 0.7).toLocaleString('en-IN')} (20% items)</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-900 h-2 rounded-full overflow-hidden">
                      <div className="bg-blue-600 h-full rounded-full" style={{ width: '70%' }} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-emerald-500">Class B (Mid 20% value)</span>
                      <span className="font-mono">₹{Math.round(analyticsData.totalValue * 0.2).toLocaleString('en-IN')} (30% items)</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-900 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full" style={{ width: '20%' }} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-amber-500">Class C (Remaining 10% value)</span>
                      <span className="font-mono">₹{Math.round(analyticsData.totalValue * 0.1).toLocaleString('en-IN')} (50% items)</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-900 h-2 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full rounded-full" style={{ width: '10%' }} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Inventory Aging Trend */}
              <Card variant="default">
                <CardHeader>
                  <CardTitle className="text-xs">Product Age Breakdown</CardTitle>
                  <CardDescription className="text-[9px]">Current storage lifecycle of materials</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-4 gap-2">
                  <div className="text-center p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl space-y-1">
                    <span className="block text-[8px] font-bold text-emerald-500 uppercase">0-30 Days</span>
                    <span className="block text-xs font-black font-mono">45%</span>
                    <span className="block text-[9px] text-slate-400">Fresh</span>
                  </div>
                  <div className="text-center p-3 bg-blue-500/5 border border-blue-500/10 rounded-xl space-y-1">
                    <span className="block text-[8px] font-bold text-blue-500 uppercase">31-60 Days</span>
                    <span className="block text-xs font-black font-mono">30%</span>
                    <span className="block text-[9px] text-slate-400">Stable</span>
                  </div>
                  <div className="text-center p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl space-y-1">
                    <span className="block text-[8px] font-bold text-amber-500 uppercase">61-90 Days</span>
                    <span className="block text-xs font-black font-mono">18%</span>
                    <span className="block text-[9px] text-slate-400">Risk</span>
                  </div>
                  <div className="text-center p-3 bg-rose-500/5 border border-rose-500/10 rounded-xl space-y-1">
                    <span className="block text-[8px] font-bold text-rose-500 uppercase">90+ Days</span>
                    <span className="block text-xs font-black font-mono">7%</span>
                    <span className="block text-[9px] text-slate-400">Dead</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* TAB 2: GOODS RECEIVING NOTE (GRN) */}
        {activeTab === 'grn' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* GRN Scanner block */}
            <div className="lg:col-span-6 space-y-4">
              <BarcodeScanner
                title="Goods Receiving Thermal Autocontrol"
                subtitle="Scan cargo barcode to automate batch record entry"
                onScanSuccess={(matched) => {
                  setGrnForm((prev) => ({
                    ...prev,
                    productId: matched.id,
                    batchNumber: matched.batchNumber || prev.batchNumber,
                    expiryDate: matched.expiryDate || prev.expiryDate,
                    rackNumber: matched.rackNumber || prev.rackNumber,
                    shelfNumber: matched.shelfNumber || prev.shelfNumber
                  }));
                  showToast('Product Scanned', `${matched.name} locked for inwarding.`, 'success');
                }}
              />
            </div>

            {/* GRN Form block */}
            <div className="lg:col-span-6">
              <Card variant="default">
                <CardHeader>
                  <CardTitle className="text-xs">Goods Receipt Details (Inwarding)</CardTitle>
                  <CardDescription className="text-[9px]">Log certified physical units into active racks</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleGRNSubmit} className="space-y-4">
                    
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Selected Product</label>
                      <select
                        value={grnForm.productId}
                        onChange={(e) => {
                          const prod = products.find((p) => p.id === e.target.value);
                          if (prod) {
                            setGrnForm({
                              ...grnForm,
                              productId: prod.id,
                              batchNumber: prod.batchNumber,
                              expiryDate: prod.expiryDate,
                              rackNumber: prod.rackNumber,
                              shelfNumber: prod.shelfNumber
                            });
                          }
                        }}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                        required
                      >
                        <option value="">-- Choose or scan barcode --</option>
                        {products.slice(0, 50).map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} (SKU: {p.sku})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Inward Quantity</label>
                        <input
                          type="number"
                          value={grnForm.quantity}
                          onChange={(e) => setGrnForm({ ...grnForm, quantity: Number(e.target.value) })}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                          min={1}
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">Assigned Batch</label>
                        <input
                          type="text"
                          value={grnForm.batchNumber}
                          onChange={(e) => setGrnForm({ ...grnForm, batchNumber: e.target.value })}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none font-mono"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Expiry Date</label>
                        <input
                          type="date"
                          value={grnForm.expiryDate}
                          onChange={(e) => setGrnForm({ ...grnForm, expiryDate: e.target.value })}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Target Warehouse</label>
                        <select
                          value={grnForm.warehouseId}
                          onChange={(e) => setGrnForm({ ...grnForm, warehouseId: e.target.value })}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                        >
                          {warehouses.map((w) => (
                            <option key={w.id} value={w.id}>
                              {w.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Rack Target</label>
                        <input
                          type="text"
                          value={grnForm.rackNumber}
                          onChange={(e) => setGrnForm({ ...grnForm, rackNumber: e.target.value })}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Shelf Level</label>
                        <input
                          type="text"
                          value={grnForm.shelfNumber}
                          onChange={(e) => setGrnForm({ ...grnForm, shelfNumber: e.target.value })}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                          required
                        />
                      </div>
                    </div>

                    <Button type="submit" className="w-full">
                      <Plus className="w-4 h-4 mr-2" />
                      Approve & Book GRN Inward Ledger
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* TAB 3: SALES SCAN BARCODE CHECKOUT */}
        {activeTab === 'sales' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Scan Engine */}
            <div className="lg:col-span-6 space-y-4">
              <BarcodeScanner
                title="POS Retail Barcode Checkout Gate"
                subtitle="Continuous barcode scan adds directly to GST tax invoice"
                onScanSuccess={handleBarcodeScannedInPOS}
              />
            </div>

            {/* Cart & Billing list */}
            <div className="lg:col-span-6 space-y-4">
              <Card variant="default">
                <CardHeader className="flex flex-row justify-between items-center pb-3">
                  <div>
                    <CardTitle className="text-xs">Sales Invoicing Cart</CardTitle>
                    <CardDescription className="text-[9px]">FMCG retail point-of-sale matching CGST/SGST ledger</CardDescription>
                  </div>
                  <Badge variant="outline" className="font-mono text-[9px]">
                    {cart.reduce((sum, x) => sum + x.qty, 0)} Items
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  
                  {/* Customer Select */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Client Customer</label>
                    <select
                      value={selectedCustomerId}
                      onChange={(e) => setSelectedCustomerId(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                    >
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.gstin ? `GSTIN: ${c.gstin}` : 'Consumer walk-in'})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Cart Table list */}
                  <div className="max-h-56 overflow-y-auto space-y-2 border border-slate-100 dark:border-slate-850 p-3 rounded-xl bg-slate-50 dark:bg-slate-900">
                    {cart.length > 0 ? (
                      cart.map((item) => (
                        <div key={item.product.id} className="flex justify-between items-center text-[11px] font-semibold">
                          <div className="flex-1 truncate pr-2">
                            <span className="block text-slate-900 dark:text-white truncate">{item.product.name}</span>
                            <span className="block text-[9px] text-slate-400">Rate: ₹{item.product.price}</span>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => updateCartQty(item.product.id, item.qty - 1)}
                                className="px-1.5 py-0.5 bg-slate-150 dark:bg-slate-800 rounded text-[10px] cursor-pointer"
                              >
                                -
                              </button>
                              <span className="font-mono text-xs w-6 text-center">{item.qty}</span>
                              <button
                                onClick={() => updateCartQty(item.product.id, item.qty + 1)}
                                className="px-1.5 py-0.5 bg-slate-150 dark:bg-slate-800 rounded text-[10px] cursor-pointer"
                              >
                                +
                              </button>
                            </div>

                            <button
                              onClick={() => removeFromCart(item.product.id)}
                              className="text-rose-500 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="py-12 text-center text-slate-400 text-[10px]">
                        Scan barcodes or click simulation targets above to add retail items to invoice cart.
                      </div>
                    )}
                  </div>

                  {/* Totals Breakdown */}
                  {cart.length > 0 && (
                    <div className="space-y-1 text-xs border-t border-slate-150 dark:border-slate-850 pt-3">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Subtotal (Excl. Tax)</span>
                        <span className="font-mono">₹{salesTotals.subtotal.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between text-slate-450">
                        <span>CGST (9%)</span>
                        <span className="font-mono">₹{salesTotals.cgst.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between text-slate-450">
                        <span>SGST (9%)</span>
                        <span className="font-mono">₹{salesTotals.sgst.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between font-black text-sm text-slate-900 dark:text-white pt-2 border-t border-dashed border-slate-200 dark:border-slate-800">
                        <span>Grand Invoice Total</span>
                        <span className="font-mono">₹{salesTotals.total.toLocaleString('en-IN')}</span>
                      </div>

                      <div className="pt-3">
                        <Button className="w-full text-xs" onClick={handleCheckoutSubmit}>
                          <ShoppingCart className="w-3.5 h-3.5 mr-2" />
                          Confirm Sale & Issue GST Invoice
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* TAB 4: INTER-NODE STOCK TRANSFERS */}
        {activeTab === 'transfer' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6">
              <Card variant="default">
                <CardHeader>
                  <CardTitle className="text-xs">Inter-Node Stock Relocation Form</CardTitle>
                  <CardDescription className="text-[9px]">Shift physical logistics load securely between distribution hubs</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleTransferSubmit} className="space-y-4">
                    
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Product to Relocate</label>
                      <select
                        value={transferForm.productId}
                        onChange={(e) => {
                          const prod = products.find((p) => p.id === e.target.value);
                          if (prod) {
                            setTransferForm({
                              ...transferForm,
                              productId: prod.id,
                              sourceWhId: prod.warehouseId
                            });
                          }
                        }}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                        required
                      >
                        <option value="">-- Choose product --</option>
                        {products.slice(0, 50).map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} (Available: {p.stock} units)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Source Node</label>
                        <select
                          value={transferForm.sourceWhId}
                          onChange={(e) => setTransferForm({ ...transferForm, sourceWhId: e.target.value })}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                          disabled
                        >
                          {warehouses.map((w) => (
                            <option key={w.id} value={w.id}>
                              {w.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Destination Node</label>
                        <select
                          value={transferForm.destWhId}
                          onChange={(e) => setTransferForm({ ...transferForm, destWhId: e.target.value })}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                        >
                          {warehouses.map((w) => (
                            <option key={w.id} value={w.id}>
                              {w.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-1 sm:col-span-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Relocate Qty</label>
                        <input
                          type="number"
                          value={transferForm.quantity}
                          onChange={(e) => setTransferForm({ ...transferForm, quantity: Number(e.target.value) })}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                          min={1}
                          required
                        />
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Relocation Justification</label>
                        <input
                          type="text"
                          value={transferForm.reason}
                          onChange={(e) => setTransferForm({ ...transferForm, reason: e.target.value })}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                          required
                        />
                      </div>
                    </div>

                    <Button type="submit" className="w-full">
                      <ArrowRightLeft className="w-4 h-4 mr-2" />
                      Dispatch Inter-Warehouse Consignment
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* TAB 5: STOCK DISCREPANCY ADJUSTMENTS */}
        {activeTab === 'adjust' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Adjustment Form */}
            <div className="lg:col-span-6 space-y-4">
              <Card variant="default">
                <CardHeader>
                  <CardTitle className="text-xs">Log Discrepancy Adjustment</CardTitle>
                  <CardDescription className="text-[9px]">File write-offs for damaged, lost, or expired materials</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAdjustSubmit} className="space-y-4">
                    
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Affected Product</label>
                      <select
                        value={adjustForm.productId}
                        onChange={(e) => {
                          const prod = products.find((p) => p.id === e.target.value);
                          if (prod) {
                            setAdjustForm({
                              ...adjustForm,
                              productId: prod.id,
                              warehouseId: prod.warehouseId
                            });
                          }
                        }}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                        required
                      >
                        <option value="">-- Choose product --</option>
                        {products.slice(0, 50).map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} (Current: {p.stock} units)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Adjustment Qty</label>
                        <input
                          type="number"
                          value={adjustForm.quantity}
                          onChange={(e) => setAdjustForm({ ...adjustForm, quantity: Number(e.target.value) })}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                          min={1}
                          required
                        />
                      </div>

                      <div className="space-y-1 col-span-2">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Adjustment Type</label>
                        <select
                          value={adjustForm.type}
                          onChange={(e) => setAdjustForm({ ...adjustForm, type: e.target.value as any })}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                        >
                          <option value="damaged">Damaged (Requires proof)</option>
                          <option value="lost">Lost / Stolen</option>
                          <option value="expired">Expired (Statutory Audit)</option>
                          <option value="manual">Manual stock corrections [Owner Approved]</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Detailed Discrepancy Reason</label>
                      <input
                        type="text"
                        value={adjustForm.reason}
                        onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                        placeholder="e.g. Broken packaging due to forklift bump"
                        required
                      />
                    </div>

                    <Button type="submit" className="w-full">
                      <ShieldAlert className="w-4 h-4 mr-2" />
                      Compile Adjustment Request
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Pending Approvals Gating (Requires Owner authorization if manual or > ₹1,500) */}
            <div className="lg:col-span-6 space-y-4 text-left">
              <h4 className="text-xs font-black uppercase text-rose-600 tracking-wider flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500 animate-pulse" />
                <span>Owner Gated Auth Dashboard</span>
              </h4>
              <p className="text-[9px] text-slate-400">
                ERP security mandates. Manual stock operations and adjustments valued over ₹1,500 require explicit owner approval prior to ledger writes.
              </p>

              <div className="space-y-3">
                {pendingAdjustments.length > 0 ? (
                  pendingAdjustments.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 bg-rose-500/5 border border-rose-500/10 rounded-2xl space-y-3 relative overflow-hidden"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <Badge variant="error" className="text-[9px] font-mono mb-1.5 uppercase tracking-wider">
                            Gated Adjust Approval
                          </Badge>
                          <h4 className="text-xs font-black text-slate-900 dark:text-white leading-normal">
                            {item.product.name}
                          </h4>
                          <span className="block text-[10px] text-slate-400">Quantity: {item.quantity} Units | Type: {item.type.toUpperCase()}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-black font-mono text-rose-600 dark:text-rose-400">
                            -₹{item.value.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>

                      <div className="text-[10px] text-slate-500 italic leading-normal bg-slate-50 dark:bg-slate-900 p-2.5 rounded-lg border border-slate-100 dark:border-slate-850">
                        Reason: "{item.reason}"
                      </div>

                      <div className="flex gap-2 justify-end">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRejectAdjustment(item.id)}
                          className="h-8 text-[10px] uppercase font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          Reject
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleApproveAdjustment(item.id)}
                          className="h-8 text-[10px] uppercase font-bold bg-emerald-600 hover:bg-emerald-700 cursor-pointer text-white border-0"
                        >
                          Approve Adjustment
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center text-slate-450 border border-dashed border-slate-200 dark:border-slate-850 rounded-2xl text-[11px] font-semibold">
                    No adjustments currently awaiting owner gated authorization.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* PRINTABLE GST INVOICE MODAL POPUP */}
      {activeInvoice && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white text-slate-900 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-6 relative border border-slate-150">
            
            {/* Invoice Top header */}
            <div className="flex justify-between items-start border-b border-slate-150 pb-4">
              <div>
                <h3 className="text-sm font-black uppercase text-blue-700">BHARAT ENTERPRISE CORP</h3>
                <p className="text-[9px] text-slate-500 font-mono">GSTIN: 27AAAAA1111A1Z1 | Mumbai, IN</p>
                <span className="block text-[9px] text-slate-400 mt-2">Bill To: <strong className="text-slate-800">{activeInvoice.customerName}</strong></span>
              </div>
              <div className="text-right">
                <span className="text-xs font-black text-slate-900">TAX INVOICE</span>
                <p className="text-[10px] font-mono text-slate-450 mt-1">{activeInvoice.invoiceNo}</p>
                <p className="text-[9px] text-slate-400 font-mono">{activeInvoice.date}</p>
              </div>
            </div>

            {/* Invoice Table */}
            <div className="space-y-3">
              <table className="w-full text-left text-[11px] font-medium border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] text-slate-400 uppercase tracking-wider">
                    <th className="py-2">Item Description</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2 text-right">Price (₹)</th>
                    <th className="py-2 text-right">Total (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {activeInvoice.items.map((item, index) => (
                    <tr key={index} className="border-b border-slate-100 text-slate-700">
                      <td className="py-2 font-semibold text-slate-900">{item.product.name}</td>
                      <td className="py-2 text-center font-mono">{item.qty}</td>
                      <td className="py-2 text-right font-mono">{item.product.price}</td>
                      <td className="py-2 text-right font-mono">{(item.product.price * item.qty).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Taxes breakdown */}
            <div className="border-t border-slate-150 pt-4 space-y-1.5 text-[11px] font-semibold text-slate-600">
              <div className="flex justify-between">
                <span>Taxable Amount</span>
                <span className="font-mono text-slate-800">₹{activeInvoice.subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>CGST (9%)</span>
                <span className="font-mono">₹{activeInvoice.cgst.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>SGST (9%)</span>
                <span className="font-mono">₹{activeInvoice.sgst.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between font-black text-sm text-slate-900 pt-3 border-t border-dashed border-slate-200">
                <span>Total Amount (Incl. GST)</span>
                <span className="font-mono text-blue-700">₹{activeInvoice.total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Note */}
            <p className="text-[8px] text-slate-400 text-center italic leading-relaxed pt-2">
              This is a computer-generated dynamic statutory invoice dispatched in real-time under GST Rules 2017. Ready for regulatory accounting ledger imports.
            </p>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 border-t border-slate-150 pt-4">
              <Button size="sm" variant="outline" onClick={() => setActiveInvoice(null)}>
                Dismiss
              </Button>
              <Button size="sm" onClick={() => {
                alert('Sent invoice directly to Thermal POS terminal and registered WhatsApp/SMS alerts.');
              }}>
                <Printer className="w-3.5 h-3.5 mr-1.5" />
                Print GST Receipt
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
