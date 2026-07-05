import React, { useState, useMemo } from 'react';
import { useInventory, PurchaseRequest } from '../../context/InventoryContext';
import { PurchaseOrder } from '../../data/demoData';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useToast } from '../ui/Toast';
import {
  Truck, FileText, ClipboardList, TrendingUp, Sparkles, Plus,
  CheckCircle, XCircle, AlertTriangle, UserCheck, Star, ArrowRight, ArrowDown, Search
} from 'lucide-react';

export const PurchasesPortal: React.FC = () => {
  const {
    suppliers,
    purchaseOrders,
    purchaseRequests,
    createPurchaseRequest,
    approvePurchaseRequest,
    rejectPurchaseRequest,
    createPurchaseOrder,
    products
  } = useInventory();

  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'vendors' | 'requests' | 'orders' | 'comparison'>('vendors');

  // Search filter
  const [vendorSearch, setVendorSearch] = useState('');

  const filteredVendors = useMemo(() => {
    return suppliers.filter((s) =>
      s.name.toLowerCase().includes(vendorSearch.toLowerCase()) ||
      s.city.toLowerCase().includes(vendorSearch.toLowerCase()) ||
      s.gstin?.toLowerCase().includes(vendorSearch.toLowerCase())
    );
  }, [suppliers, vendorSearch]);

  // ========================================================
  // SUB-FORM: Create Purchase Request (PR) State
  // ========================================================
  const [prForm, setPrForm] = useState({
    supplierId: '',
    productId: '',
    quantity: 150,
    rate: 110
  });

  const handlePRSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === prForm.productId);
    const supp = suppliers.find((s) => s.id === prForm.supplierId);

    if (!prod || !supp) {
      alert('Please select valid Supplier and Product.');
      return;
    }

    createPurchaseRequest({
      supplierName: supp.name,
      productName: prod.name,
      productId: prod.id,
      quantity: prForm.quantity,
      rate: prForm.rate
    });

    setPrForm((prev) => ({ ...prev, quantity: 150 }));
  };

  // ========================================================
  // SUB-FORM: Create Manual Purchase Order (PO) State
  // ========================================================
  const [poForm, setPoForm] = useState({
    supplierId: '',
    total: 85000,
    itemsCount: 4
  });

  const handlePOSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const supp = suppliers.find((s) => s.id === poForm.supplierId);
    if (!supp) return;

    createPurchaseOrder({
      supplierName: supp.name,
      date: new Date().toISOString().split('T')[0],
      total: poForm.total,
      gstAmount: Math.round(poForm.total * 0.18),
      status: 'Sent',
      itemsCount: poForm.itemsCount
    });

    setPoForm((prev) => ({ ...prev, total: 85000, itemsCount: 4 }));
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Tab Navigation */}
      <div className="flex border-b border-slate-150 dark:border-slate-850 overflow-x-auto gap-2">
        <button
          onClick={() => setActiveTab('vendors')}
          className={`cursor-pointer pb-2 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'vendors'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Registered Vendors
        </button>
        <button
          onClick={() => setActiveTab('requests')}
          className={`cursor-pointer pb-2 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'requests'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Purchase Requests ({purchaseRequests.filter((r) => r.status === 'Pending').length})
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`cursor-pointer pb-2 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'orders'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Purchase Restocks (PO)
        </button>
        <button
          onClick={() => setActiveTab('comparison')}
          className={`cursor-pointer pb-2 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'comparison'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Vendor Benchmarking
        </button>
      </div>

      {/* TAB 1: VENDORS REGISTRY */}
      {activeTab === 'vendors' && (
        <div className="space-y-4">
          <div className="flex gap-4 max-w-md">
            <div className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={vendorSearch}
                onChange={(e) => setVendorSearch(e.target.value)}
                placeholder="Search by vendor name, GIDC zone, GSTIN..."
                className="bg-transparent text-xs outline-none w-full text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredVendors.slice(0, 18).map((vendor, idx) => {
              // Simulated dynamic scorecards
              const stars = 4 + (idx % 2 === 0 ? 0.8 : 0.4);
              const performance = 90 + (idx % 11);
              return (
                <Card key={vendor.id} variant="default" className="text-left relative overflow-hidden">
                  <CardHeader className="pb-2 border-b border-slate-100 dark:border-slate-900">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider">{vendor.id}</span>
                        <CardTitle className="text-xs text-slate-900 dark:text-white truncate max-w-[180px]">{vendor.name}</CardTitle>
                      </div>
                      <Badge variant="success" className="text-[9px] font-mono scale-90">
                        {vendor.state}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-3 space-y-3">
                    <div className="text-[10px] space-y-1 text-slate-500 leading-normal">
                      <p>City: <strong className="text-slate-700 dark:text-slate-300">{vendor.city}</strong></p>
                      <p className="font-mono">GSTIN: {vendor.gstin || 'Statutory GST Exempt'}</p>
                    </div>

                    {/* Ratings and Lead SLA */}
                    <div className="flex justify-between items-center text-[11px] font-semibold pt-2.5 border-t border-slate-100 dark:border-slate-900">
                      <div className="flex items-center gap-1 text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-amber-500" />
                        <span>{stars} Stars</span>
                      </div>
                      <div className="text-slate-500">
                        SLA Lead: <span className="font-mono text-emerald-600 dark:text-emerald-400">{performance}% on-time</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: PURCHASE REQUESTS (PR) */}
      {activeTab === 'requests' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Create PR Form */}
          <div className="lg:col-span-4">
            <Card variant="default">
              <CardHeader>
                <CardTitle className="text-xs">Create Purchase Request (PR)</CardTitle>
                <CardDescription className="text-[9px]">File internal procurement requests for supplier restocks</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePRSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Select Vendor</label>
                    <select
                      value={prForm.supplierId}
                      onChange={(e) => setPrForm({ ...prForm, supplierId: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                      required
                    >
                      <option value="">-- Choose registered vendor --</option>
                      {suppliers.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Catalog Product</label>
                    <select
                      value={prForm.productId}
                      onChange={(e) => {
                        const prod = products.find((p) => p.id === e.target.value);
                        setPrForm({
                          ...prForm,
                          productId: e.target.value,
                          rate: prod?.cost || 100
                        });
                      }}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                      required
                    >
                      <option value="">-- Choose catalog item --</option>
                      {products.slice(0, 50).map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (Cost: ₹{p.cost})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Quantity</label>
                      <input
                        type="number"
                        value={prForm.quantity}
                        onChange={(e) => setPrForm({ ...prForm, quantity: Number(e.target.value) })}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                        min={1}
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Contract Rate (₹)</label>
                      <input
                        type="number"
                        value={prForm.rate}
                        onChange={(e) => setPrForm({ ...prForm, rate: Number(e.target.value) })}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none font-mono"
                        required
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    File Purchase Request
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* PR Processing List */}
          <div className="lg:col-span-8 space-y-3">
            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Active Purchase Requests</h4>
            {purchaseRequests.length > 0 ? (
              <div className="space-y-3">
                {purchaseRequests.map((pr) => (
                  <div
                    key={pr.id}
                    className="p-4 bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-900 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left relative overflow-hidden"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-black text-blue-600">{pr.id}</span>
                        <Badge variant={pr.status === 'PO Created' ? 'success' : pr.status === 'Rejected' ? 'error' : 'warning'} className="text-[9px] py-0">
                          {pr.status}
                        </Badge>
                      </div>
                      <h4 className="text-xs font-black text-slate-900 dark:text-white leading-normal">
                        {pr.productName}
                      </h4>
                      <p className="text-[10px] text-slate-400">
                        Vendor: <strong className="text-slate-600 dark:text-slate-300">{pr.supplierName}</strong> | Date: {pr.date}
                      </p>
                    </div>

                    <div className="flex flex-row sm:flex-col items-end gap-3 justify-between sm:justify-center">
                      <div className="text-right">
                        <span className="block text-[9px] text-slate-400 uppercase font-black">Holdings Total</span>
                        <span className="block text-xs font-mono font-black text-slate-800 dark:text-slate-200">
                          ₹{(pr.quantity * pr.rate).toLocaleString('en-IN')}
                        </span>
                        <span className="block text-[9px] text-slate-400 font-mono font-semibold">{pr.quantity} units @ ₹{pr.rate}</span>
                      </div>

                      {pr.status === 'Pending' && (
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => rejectPurchaseRequest(pr.id)}
                            className="h-7 text-[9px] font-bold uppercase py-0.5 cursor-pointer text-slate-500 hover:bg-slate-100"
                          >
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => approvePurchaseRequest(pr.id)}
                            className="h-7 text-[9px] font-bold uppercase py-0.5 bg-blue-600 hover:bg-blue-700 text-white cursor-pointer border-0"
                          >
                            Approve PR
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400 text-xs border border-dashed border-slate-150 dark:border-slate-850 rounded-2xl">
                Procurement pipeline is currently clear. File a request using the left form.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: PURCHASE ORDERS (PO) */}
      {activeTab === 'orders' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Dispatch PO Form */}
          <div className="lg:col-span-4">
            <Card variant="default">
              <CardHeader>
                <CardTitle className="text-xs">Issue Manual Purchase Order</CardTitle>
                <CardDescription className="text-[9px]">Bypasses PR to directly dispatch purchase contracts to supplier</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePOSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Vendor Supplier</label>
                    <select
                      value={poForm.supplierId}
                      onChange={(e) => setPoForm({ ...poForm, supplierId: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                      required
                    >
                      <option value="">-- Choose vendor --</option>
                      {suppliers.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Valuation (₹)</label>
                      <input
                        type="number"
                        value={poForm.total}
                        onChange={(e) => setPoForm({ ...poForm, total: Number(e.target.value) })}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none font-mono"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Items Count</label>
                      <input
                        type="number"
                        value={poForm.itemsCount}
                        onChange={(e) => setPoForm({ ...poForm, itemsCount: Number(e.target.value) })}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
                        min={1}
                        required
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Issue Purchase Order
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* PO List */}
          <div className="lg:col-span-8 space-y-3 max-h-[500px] overflow-y-auto pr-2">
            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Purchase Orders Registry ({purchaseOrders.length})</h4>
            <div className="space-y-2">
              {purchaseOrders.slice(0, 15).map((po) => (
                <div
                  key={po.id}
                  className="p-3 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-900 rounded-xl flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-350"
                >
                  <div className="truncate pr-2">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="font-mono text-xs font-black text-slate-900 dark:text-white">{po.id}</span>
                      <Badge variant={po.status === 'Received' ? 'success' : 'info'} className="text-[8px] py-0">
                        {po.status}
                      </Badge>
                    </div>
                    <span className="block text-slate-450 truncate">{po.supplierName}</span>
                    <span className="block text-[9px] text-slate-400 font-mono">Date: {po.date} | {po.itemsCount} Item categories</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-slate-900 dark:text-white font-black font-mono">
                      ₹{po.total.toLocaleString('en-IN')}
                    </span>
                    <span className="block text-[8px] text-slate-400">Tax GST Incl.</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: VENDOR COMPARISONS BENCHMARK */}
      {activeTab === 'comparison' && (
        <Card variant="default">
          <CardHeader>
            <CardTitle className="text-xs">Dynamic Vendor Benchmark Scorecard</CardTitle>
            <CardDescription className="text-[9px]">Benchmarking procurement SLA criteria for registered distribution vendors</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-xs font-medium border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-150 text-[10px] text-slate-400 uppercase tracking-widest">
                  <th className="py-3">Supplier Vendor</th>
                  <th className="py-3">Zone</th>
                  <th className="py-3 text-center">Avg Lead SLA</th>
                  <th className="py-3 text-center">Defect SLA</th>
                  <th className="py-3 text-center font-mono">GST Verified</th>
                  <th className="py-3 text-right">Procurement Rating</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.slice(0, 5).map((s, idx) => {
                  const lead = 2 + (idx % 3);
                  const rating = 4.3 + (idx * 0.15);
                  return (
                    <tr key={s.id} className="border-b border-slate-100 text-slate-700 dark:text-slate-300">
                      <td className="py-3 font-semibold text-slate-900 dark:text-white">{s.name}</td>
                      <td className="py-3">{s.state}</td>
                      <td className="py-3 text-center font-mono text-emerald-600 dark:text-emerald-400 font-bold">{lead} Days</td>
                      <td className="py-3 text-center font-mono text-blue-500 font-bold">{(0.1 * idx).toFixed(1)}%</td>
                      <td className="py-3 text-center">
                        <Badge variant="success" className="text-[9px] py-0 font-mono font-bold">Verified</Badge>
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-1 font-black text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-amber-500" />
                          <span>{rating.toFixed(1)}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

    </div>
  );
};
