import React, { useState, useMemo } from 'react';
import { useInventory, Product, Customer } from '../../context/InventoryContext';
import { useApp } from '../../context/AppContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useToast } from '../ui/Toast';
import {
  FileText, Search, Plus, Filter, Download, Calendar, ArrowUpRight, CheckSquare,
  ChevronRight, ArrowLeft, Landmark, FileCheck, Landmark as BankIcon, RefreshCw, X, Trash2, Printer
} from 'lucide-react';

interface InvoiceLineItem {
  productId: string;
  name: string;
  hsnCode: string;
  qty: number;
  rate: number;
  gstPercent: number;
}

interface GSTInvoice {
  id: string;
  invoiceNo: string;
  type: 'Tax Invoice' | 'Quotation' | 'Proforma Invoice';
  customerId: string;
  customerName: string;
  customerGstin?: string;
  date: string;
  dueDate: string;
  items: InvoiceLineItem[];
  subtotal: number;
  discount: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
  status: 'Draft' | 'Sent' | 'Paid' | 'Overdue' | 'Approved';
  paymentTerms?: string;
  bankDetails?: string;
}

export const GstBilling: React.FC = () => {
  const { products, customers, salesOrders, setSalesOrders, showToast } = useInventory();
  const { addAuditLog } = useApp();

  const [activeTab, setActiveTab] = useState<'tax-invoice' | 'quotation' | 'proforma'>('tax-invoice');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Search/Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // New Invoice Form State
  const [formType, setFormType] = useState<'Tax Invoice' | 'Quotation' | 'Proforma Invoice'>('Tax Invoice');
  const [formCustomerId, setFormCustomerId] = useState('cust-1');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formDueDate, setFormDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split('T')[0];
  });
  const [formItems, setFormItems] = useState<InvoiceLineItem[]>([]);
  const [formDiscount, setFormDiscount] = useState(0);
  const [formTerms, setFormTerms] = useState('1. Payment is due within 15 days of invoice date.\n2. Goods once sold will not be taken back or exchanged.');
  const [formBank, setFormBank] = useState('State Bank of India | IFSC: SBIN0000214 | A/C: 382451000951');

  // Selected item line accumulator
  const [tempProductId, setTempProductId] = useState('');
  const [tempQty, setTempQty] = useState(1);
  const [tempRate, setTempRate] = useState(0);

  // High fidelity local invoices list
  const [localInvoices, setLocalInvoices] = useState<GSTInvoice[]>([
    {
      id: 'INV-021',
      invoiceNo: 'INV-2026-0021',
      type: 'Tax Invoice',
      customerId: 'cust-1',
      customerName: 'sai Prasad Retailers',
      customerGstin: '27AAAAA5555A1Z2',
      date: '2026-06-20',
      dueDate: '2026-07-05',
      items: [
        { productId: 'prod-1', name: 'Maggi 2-Min Masala Noodles - Batch 001', hsnCode: '19023010', qty: 100, rate: 120, gstPercent: 5 },
        { productId: 'prod-2', name: 'Parle-G Gold Biscuits (100g) - Batch 002', hsnCode: '19053100', qty: 250, rate: 20, gstPercent: 12 }
      ],
      subtotal: 17000,
      discount: 500,
      cgst: 550,
      sgst: 550,
      igst: 0,
      total: 17600,
      status: 'Paid'
    },
    {
      id: 'QT-042',
      invoiceNo: 'QT-2026-0042',
      type: 'Quotation',
      customerId: 'cust-2',
      customerName: 'Balaji Commercial Agency',
      customerGstin: '27BBBBB1111B1Z2',
      date: '2026-06-25',
      dueDate: '2026-07-15',
      items: [
        { productId: 'prod-8', name: 'Fortune Soyabean Health Oil (1L) - Batch 008', hsnCode: '15079010', qty: 50, rate: 130, gstPercent: 5 }
      ],
      subtotal: 6500,
      discount: 0,
      cgst: 162.5,
      sgst: 162.5,
      igst: 0,
      total: 6825,
      status: 'Approved'
    }
  ]);

  const selectedCustomer = useMemo(() => {
    return customers.find((c) => c.id === formCustomerId) || customers[0];
  }, [customers, formCustomerId]);

  // Aggregate stats
  const billingStats = useMemo(() => {
    let totalTaxCollected = 0;
    let outstandingReceivables = 0;
    let paidInvoicesCount = 0;

    localInvoices.forEach((inv) => {
      if (inv.type === 'Tax Invoice') {
        totalTaxCollected += inv.cgst + inv.sgst + inv.igst;
        if (inv.status !== 'Paid') outstandingReceivables += inv.total;
        if (inv.status === 'Paid') paidInvoicesCount++;
      }
    });

    return { totalTaxCollected, outstandingReceivables, paidInvoicesCount, count: localInvoices.length };
  }, [localInvoices]);

  // Filtered list
  const filteredInvoices = useMemo(() => {
    return localInvoices.filter((inv) => {
      const matchSearch =
        inv.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.customerName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchType =
        activeTab === 'tax-invoice'
          ? inv.type === 'Tax Invoice'
          : activeTab === 'quotation'
          ? inv.type === 'Quotation'
          : inv.type === 'Proforma Invoice';

      const matchStatus = statusFilter === 'All' || inv.status === statusFilter;

      return matchSearch && matchType && matchStatus;
    });
  }, [localInvoices, searchTerm, activeTab, statusFilter]);

  // Loaded Invoice for detailed document view
  const loadedInvoice = useMemo(() => {
    if (!selectedInvoiceId) return null;
    return localInvoices.find((x) => x.id === selectedInvoiceId) || null;
  }, [localInvoices, selectedInvoiceId]);

  // GST HSN summary tables builder
  const hsnSummary = useMemo(() => {
    if (!loadedInvoice) return [];
    
    // Group line items by HSN code
    const grouped = new Map<string, { base: number; taxAmount: number; rate: number }>();
    
    loadedInvoice.items.forEach((item) => {
      const lineSub = item.rate * item.qty;
      const rateRatio = loadedInvoice.subtotal > 0 ? lineSub / loadedInvoice.subtotal : 0;
      const lineDiscount = loadedInvoice.discount * rateRatio;
      const lineBase = lineSub - lineDiscount;
      const taxAmount = lineBase * (item.gstPercent / 100);

      const existing = grouped.get(item.hsnCode);
      if (existing) {
        grouped.set(item.hsnCode, {
          base: existing.base + lineBase,
          taxAmount: existing.taxAmount + taxAmount,
          rate: item.gstPercent
        });
      } else {
        grouped.set(item.hsnCode, {
          base: lineBase,
          taxAmount: taxAmount,
          rate: item.gstPercent
        });
      }
    });

    return Array.from(grouped.entries()).map(([hsn, data]) => ({
      hsn,
      base: Math.round(data.base),
      rate: data.rate,
      taxAmount: Math.round(data.taxAmount)
    }));
  }, [loadedInvoice]);

  // Form helpers
  const handleAddLineItem = () => {
    if (!tempProductId) return;
    const prod = products.find((p) => p.id === tempProductId);
    if (!prod) return;

    const rate = tempRate > 0 ? tempRate : prod.price;
    const hsn = prod.hsnCode || '19023010';

    const newItem: InvoiceLineItem = {
      productId: prod.id,
      name: prod.name,
      hsnCode: hsn,
      qty: tempQty,
      rate,
      gstPercent: prod.gstPercent || 18
    };

    setFormItems((prev) => [...prev, newItem]);
    setTempProductId('');
    setTempQty(1);
    setTempRate(0);
  };

  const handleRemoveLineItem = (idx: number) => {
    setFormItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleProductSelectionChange = (id: string) => {
    setTempProductId(id);
    const prod = products.find((p) => p.id === id);
    if (prod) {
      setTempRate(prod.price);
    }
  };

  // Compile totals for the invoice being created
  const compiledFormTotals = useMemo(() => {
    const subtotal = formItems.reduce((sum, item) => sum + item.rate * item.qty, 0);
    const isOutOfState = selectedCustomer && selectedCustomer.state && selectedCustomer.state !== 'Maharashtra';

    let cgst = 0;
    let sgst = 0;
    let igst = 0;

    formItems.forEach((item) => {
      const lineSub = item.rate * item.qty;
      const ratio = subtotal > 0 ? lineSub / subtotal : 0;
      const lineBase = lineSub - formDiscount * ratio;
      const tax = lineBase * (item.gstPercent / 100);

      if (isOutOfState) {
        igst += tax;
      } else {
        cgst += tax / 2;
        sgst += tax / 2;
      }
    });

    const totalTax = cgst + sgst + igst;
    const total = subtotal - formDiscount + totalTax;

    return {
      subtotal,
      cgst: Math.round(cgst),
      sgst: Math.round(sgst),
      igst: Math.round(igst),
      totalTax: Math.round(totalTax),
      total: Math.round(total)
    };
  }, [formItems, formDiscount, selectedCustomer]);

  // Form Submit
  const handleSaveInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (formItems.length === 0) {
      showToast('Validation Error', 'Invoice must contain at least 1 line item product.', 'error');
      return;
    }

    const typePrefix = formType === 'Tax Invoice' ? 'INV' : formType === 'Quotation' ? 'QT' : 'PI';
    const invoiceNumber = `${typePrefix}-2026-${1000 + localInvoices.length + 1}`;
    const newId = `${typePrefix}-${Date.now().toString().substring(10)}`;

    const newDoc: GSTInvoice = {
      id: newId,
      invoiceNo: invoiceNumber,
      type: formType,
      customerId: formCustomerId,
      customerName: selectedCustomer.name,
      customerGstin: selectedCustomer.gstin,
      date: formDate,
      dueDate: formDueDate,
      items: [...formItems],
      subtotal: compiledFormTotals.subtotal,
      discount: formDiscount,
      cgst: compiledFormTotals.cgst,
      sgst: compiledFormTotals.sgst,
      igst: compiledFormTotals.igst,
      total: compiledFormTotals.total,
      status: formType === 'Tax Invoice' ? 'Sent' : 'Approved',
      paymentTerms: formTerms,
      bankDetails: formBank
    };

    setLocalInvoices((prev) => [newDoc, ...prev]);

    // Also sync the order history with core Inventory Context
    if (formType === 'Tax Invoice') {
      const newSO = {
        id: `SO-${Date.now().toString().substring(8)}`,
        customerName: selectedCustomer.name,
        date: formDate,
        total: compiledFormTotals.total,
        gstAmount: compiledFormTotals.totalTax,
        status: 'Pending' as const,
        itemsCount: formItems.length
      };
      setSalesOrders((prev) => [newSO, ...prev]);
    }

    addAuditLog(
      'GST Document Generated',
      `Compiled new ${formType}: ${invoiceNumber} for ${selectedCustomer.name}. Outstanding receivables: ₹${compiledFormTotals.total}`,
      'medium'
    );

    showToast('Document Compiled', `${formType} ${invoiceNumber} compiled successfully.`, 'success');
    setIsCreating(false);
    setSelectedInvoiceId(newId);
    // Reset Form
    setFormItems([]);
    setFormDiscount(0);
  };

  const handlePrintDocument = () => {
    showToast('Print Spooler Command', 'Connecting with OS virtual system print loop.', 'success');
    window.print();
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-400">GST Billing &amp; Invoicing</h2>
          <p className="text-xl font-black text-slate-900 dark:text-white mt-1">Commercial Billing Center</p>
        </div>

        {!isCreating && !selectedInvoiceId && (
          <Button size="xs" className="gap-1.5 h-8 text-[11px]" onClick={() => setIsCreating(true)}>
            <Plus className="w-4 h-4" /> Generate GSTR Document
          </Button>
        )}
      </div>

      {/* TOP COMPLIANCE METRICS CARD row */}
      {!isCreating && !selectedInvoiceId && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Card variant="glass">
            <CardContent className="p-4 space-y-1">
              <span className="text-[10px] font-black uppercase text-slate-400">Consolidated Tax Collected</span>
              <div className="text-xl font-black text-blue-650 dark:text-blue-400">
                ₹{billingStats.totalTaxCollected.toLocaleString('en-IN')}
              </div>
              <p className="text-[9px] text-slate-400">CGST/SGST/IGST pooled balance</p>
            </CardContent>
          </Card>

          <Card variant="glass">
            <CardContent className="p-4 space-y-1">
              <span className="text-[10px] font-black uppercase text-rose-500">Invoiced Receivables</span>
              <div className="text-xl font-black text-rose-600 dark:text-rose-400 font-mono">
                ₹{billingStats.outstandingReceivables.toLocaleString('en-IN')}
              </div>
              <p className="text-[9px] text-slate-400">Awaiting GSTR settlement logs</p>
            </CardContent>
          </Card>

          <Card variant="glass">
            <CardContent className="p-4 space-y-1">
              <span className="text-[10px] font-black uppercase text-emerald-500">Fully Cleared Invoices</span>
              <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                {billingStats.paidInvoicesCount} Invoices
              </div>
              <p className="text-[9px] text-slate-400">Reconciled bank records</p>
            </CardContent>
          </Card>

          <Card variant="glass">
            <CardContent className="p-4 space-y-1">
              <span className="text-[10px] font-black uppercase text-slate-400">Document registry logs</span>
              <div className="text-xl font-black text-slate-900 dark:text-white">
                {billingStats.count} folders
              </div>
              <p className="text-[9px] text-slate-400">Continuous tax-compliance records</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* THREE PANELS VIEWPORT: 1. LIST VIEW, 2. DOCUMENT CREATION FORM, 3. COMPLETED DOCUMENT VIEWER */}

      {/* 1. DIRECTORY LIST VIEW */}
      {!isCreating && !selectedInvoiceId && (
        <Card variant="default">
          {/* Tabs header */}
          <div className="flex border-b border-slate-100 dark:border-slate-900 px-4 pt-3 gap-3">
            <button
              onClick={() => { setActiveTab('tax-invoice'); setStatusFilter('All'); }}
              className={`cursor-pointer pb-2 text-[11px] font-black uppercase tracking-wider border-b-2 transition-colors ${
                activeTab === 'tax-invoice' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              Tax Invoices
            </button>
            <button
              onClick={() => { setActiveTab('quotation'); setStatusFilter('All'); }}
              className={`cursor-pointer pb-2 text-[11px] font-black uppercase tracking-wider border-b-2 transition-colors ${
                activeTab === 'quotation' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              Quotations
            </button>
            <button
              onClick={() => { setActiveTab('proforma'); setStatusFilter('All'); }}
              className={`cursor-pointer pb-2 text-[11px] font-black uppercase tracking-wider border-b-2 transition-colors ${
                activeTab === 'proforma' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              Proforma Invoices
            </button>
          </div>

          {/* Search Toolbar */}
          <div className="p-3 bg-slate-50/50 dark:bg-slate-900/10 border-b border-slate-100 dark:border-slate-900 flex flex-col sm:flex-row gap-2">
            <div className="flex-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-2.5 py-1.5 flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search GSTR books by reference no, client name..."
                className="w-full bg-transparent border-0 outline-none text-xs text-slate-850 dark:text-slate-150"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none"
            >
              <option value="All">All statuses</option>
              <option value="Paid">Fully Paid</option>
              <option value="Sent">Sent / Outstanding</option>
              <option value="Draft">Draft</option>
              <option value="Approved">Approved</option>
            </select>
          </div>

          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50/60 dark:bg-slate-900/60 text-[9px] uppercase font-bold text-slate-400">
                <tr>
                  <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900">Document No</th>
                  <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900">Corporate Buyer</th>
                  <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900">GSTIN</th>
                  <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900">Document Date</th>
                  <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900">Total Valuation</th>
                  <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900">Clearing Status</th>
                  <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-900 text-xs">
                {filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-slate-400 font-mono">
                      No compliance documents matched directory query filters.
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map((inv) => (
                    <tr
                      key={inv.id}
                      onClick={() => setSelectedInvoiceId(inv.id)}
                      className="cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono font-bold text-blue-600 dark:text-blue-450">
                        {inv.invoiceNo}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-800 dark:text-slate-100">
                        {inv.customerName}
                      </td>
                      <td className="px-4 py-3 font-mono text-[10px] font-bold">
                        {inv.customerGstin || <span className="text-slate-400 italic">Consumer</span>}
                      </td>
                      <td className="px-4 py-3 text-slate-450">
                        {inv.date}
                      </td>
                      <td className="px-4 py-3 font-black font-mono">
                        ₹{inv.total.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          className={`text-[8px] font-bold py-0.5 rounded ${
                            inv.status === 'Paid'
                              ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                              : inv.status === 'Sent'
                              ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                              : 'bg-slate-500/10 text-slate-600 border-slate-500/20'
                          }`}
                        >
                          {inv.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <Button
                          size="xs"
                          variant="outline"
                          className="h-7 text-[10px] gap-1"
                          onClick={() => setSelectedInvoiceId(inv.id)}
                        >
                          View Document <ChevronRight className="w-3 h-3" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* 2. CREATION COMPILING VIEW FORM */}
      {isCreating && (
        <Card variant="default">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900 flex flex-row justify-between items-center bg-slate-50/40 dark:bg-slate-900/10">
            <div>
              <CardTitle className="text-xs font-black uppercase tracking-wider">
                Compile GST Document
              </CardTitle>
              <CardDescription className="text-[10px]">
                Indian standard GST Compliant tax forms generator
              </CardDescription>
            </div>
            <button onClick={() => setIsCreating(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </CardHeader>

          <form onSubmit={handleSaveInvoice}>
            <CardContent className="p-5 space-y-4">
              {/* Document Type, Date, Customer selection */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Document Class</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none font-bold"
                  >
                    <option value="Tax Invoice">Tax Invoice</option>
                    <option value="Quotation">Quotation</option>
                    <option value="Proforma Invoice">Proforma Invoice</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Corporate Buyer CRM</label>
                  <select
                    value={formCustomerId}
                    onChange={(e) => setFormCustomerId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none font-semibold"
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.gstin || 'No GSTIN'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Document Date</label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Due Date for Clearance</label>
                  <input
                    type="date"
                    required
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>
              </div>

              {/* Gated Billing Address & State Code header */}
              {selectedCustomer && (
                <div className="p-3 bg-slate-50 dark:bg-slate-900 p-3 rounded-lg border border-slate-150 dark:border-slate-900 text-xs text-slate-500 font-medium grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="text-[8px] font-black uppercase text-slate-400 block mb-1">Billing Destination Address</span>
                    {selectedCustomer.address}, {selectedCustomer.city}, {selectedCustomer.state}
                  </div>
                  <div>
                    <span className="text-[8px] font-black uppercase text-slate-400 block mb-1">Tax Registration Details</span>
                    GSTIN: <strong className="font-mono text-blue-600 dark:text-blue-400">{selectedCustomer.gstin || 'UNREGISTERED CONSUMER'}</strong>
                    <span className="block text-[10px] mt-0.5">State Code: Maharashtra (HQ 27) &gt; Destination ({selectedCustomer.state})</span>
                  </div>
                </div>
              )}

              {/* Dynamic Line Items Section */}
              <div className="space-y-2.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-450 block">Product Billing Lines</span>
                
                {/* Lines Add form */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 bg-blue-500/5 border border-blue-500/10 rounded-xl">
                  <div className="sm:col-span-6 space-y-1">
                    <label className="text-[8px] font-black uppercase text-slate-400">Add Material Product</label>
                    <select
                      value={tempProductId}
                      onChange={(e) => handleProductSelectionChange(e.target.value)}
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-3 py-1 text-xs text-slate-900 dark:text-white outline-none"
                    >
                      <option value="">Choose item catalog reference...</option>
                      {products.filter(p => p.stock > 0).map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (Stock: {p.stock} | ₹{p.price})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-[8px] font-black uppercase text-slate-400">Quantity</label>
                    <input
                      type="number"
                      min={1}
                      value={tempQty}
                      onChange={(e) => setTempQty(Number(e.target.value))}
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-3 py-1 text-xs text-slate-900 dark:text-white outline-none font-mono"
                    />
                  </div>

                  <div className="sm:col-span-3 space-y-1">
                    <label className="text-[8px] font-black uppercase text-slate-400">Billing Rate (₹)</label>
                    <input
                      type="number"
                      value={tempRate}
                      onChange={(e) => setTempRate(Number(e.target.value))}
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-3 py-1 text-xs text-slate-900 dark:text-white outline-none font-mono"
                    />
                  </div>

                  <div className="sm:col-span-1 flex items-end">
                    <Button
                      type="button"
                      size="xs"
                      className="w-full h-8 bg-blue-600 hover:bg-blue-700"
                      onClick={handleAddLineItem}
                      disabled={!tempProductId}
                    >
                      Add
                    </Button>
                  </div>
                </div>

                {/* Selected Lines list */}
                <div className="border border-slate-150 dark:border-slate-850 rounded-xl overflow-x-auto bg-white dark:bg-slate-950">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-900 text-[8px] uppercase font-bold text-slate-400">
                      <tr>
                        <th className="px-4 py-2 border-b border-slate-100 dark:border-slate-900">Line Items</th>
                        <th className="px-4 py-2 border-b border-slate-100 dark:border-slate-900">HSN Code</th>
                        <th className="px-4 py-2 border-b border-slate-100 dark:border-slate-900 font-mono">Qty</th>
                        <th className="px-4 py-2 border-b border-slate-100 dark:border-slate-900 font-mono">Rate (₹)</th>
                        <th className="px-4 py-2 border-b border-slate-100 dark:border-slate-900">GST %</th>
                        <th className="px-4 py-2 border-b border-slate-100 dark:border-slate-900 text-right">Row Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-900 font-medium">
                      {formItems.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-6 text-slate-400 italic">
                            No billing lines registered. Add items above.
                          </td>
                        </tr>
                      ) : (
                        formItems.map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="px-4 py-2 font-bold text-slate-800 dark:text-slate-100">{item.name}</td>
                            <td className="px-4 py-2 font-mono text-[10px]">{item.hsnCode}</td>
                            <td className="px-4 py-2 font-mono">{item.qty}</td>
                            <td className="px-4 py-2 font-mono">₹{item.rate}</td>
                            <td className="px-4 py-2 font-mono">{item.gstPercent}%</td>
                            <td className="px-4 py-2 text-right flex items-center justify-end gap-2 font-mono">
                              <strong>₹{item.rate * item.qty}</strong>
                              <button onClick={() => handleRemoveLineItem(idx)} className="cursor-pointer text-slate-400 hover:text-rose-500">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Form Terms, Bank, and discount */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-4 border-t border-slate-100 dark:border-slate-900">
                <div className="sm:col-span-8 space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Bank Account Remittance Details</label>
                    <input
                      type="text"
                      value={formBank}
                      onChange={(e) => setFormBank(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none font-semibold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Declaration &amp; Terms Conditions</label>
                    <textarea
                      value={formTerms}
                      onChange={(e) => setFormTerms(e.target.value)}
                      rows={2}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none font-medium text-slate-600 dark:text-slate-450"
                    />
                  </div>
                </div>

                <div className="sm:col-span-4 bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-150 dark:border-slate-900 text-xs font-semibold space-y-2">
                  <div className="flex justify-between">
                    <span>Lines Subtotal:</span>
                    <span className="font-mono">₹{compiledFormTotals.subtotal}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Flat Cash Discount:</span>
                    <input
                      type="number"
                      value={formDiscount}
                      onChange={(e) => setFormDiscount(Number(e.target.value))}
                      className="w-20 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 px-1.5 py-0.5 rounded text-right outline-none font-mono font-bold"
                    />
                  </div>

                  <div className="flex justify-between">
                    <span>GST (CGST/SGST/IGST):</span>
                    <span className="font-mono">₹{compiledFormTotals.totalTax}</span>
                  </div>

                  <div className="flex justify-between text-base font-black text-slate-900 dark:text-white border-t border-dashed border-slate-250 dark:border-slate-800 pt-2.5 mt-2">
                    <span>NET TOTAL DEBIT</span>
                    <span className="font-mono text-blue-600 dark:text-blue-450">₹{compiledFormTotals.total}</span>
                  </div>
                </div>
              </div>
            </CardContent>

            <div className="p-4 border-t border-slate-100 dark:border-slate-900 flex justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/30">
              <Button variant="outline" size="xs" type="button" onClick={() => setIsCreating(false)}>Cancel</Button>
              <Button size="xs" className="bg-emerald-600 hover:bg-emerald-700" type="submit">Compile Document</Button>
            </div>
          </form>
        </Card>
      )}

      {/* 3. TAX DOCUMENT VIEWER */}
      {selectedInvoiceId && loadedInvoice && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <Button size="xs" variant="outline" className="gap-1.5 h-8 text-[11px]" onClick={() => setSelectedInvoiceId(null)}>
              <ArrowLeft className="w-4 h-4" /> Back to GSTR Books
            </Button>

            <div className="flex gap-2">
              <Button size="xs" variant="outline" className="gap-1.5 h-8 text-[11px] hover:bg-slate-100 dark:hover:bg-slate-900" onClick={handlePrintDocument}>
                <Printer className="w-3.5 h-3.5" /> Virtual Print
              </Button>
              <Button size="xs" className="gap-1.5 h-8 text-[11px]" onClick={() => {
                // Mock clearing/marking as Paid
                setLocalInvoices((prev) =>
                  prev.map((x) => (x.id === loadedInvoice.id ? { ...x, status: 'Paid' as const } : x))
                );
                addAuditLog('GST Reconciliation complete', `Marked ${loadedInvoice.invoiceNo} as PAID. Received bank clearance ledger credit write-off.`, 'medium');
                showToast('Success', 'Cleared outstanding debt balance. Customer ledger consolidated.', 'success');
              }} disabled={loadedInvoice.status === 'Paid' || loadedInvoice.type !== 'Tax Invoice'}>
                <FileCheck className="w-3.5 h-3.5" /> Reconcile Receipt
              </Button>
            </div>
          </div>

          {/* Compliant GST Document Frame */}
          <Card variant="default" className="p-8 max-w-4xl mx-auto bg-white text-slate-800 font-sans shadow-xl border border-slate-200 select-text relative">
            <Badge className="absolute top-6 right-6 font-mono text-[10px] tracking-wider bg-blue-600 text-white font-extrabold uppercase">
              {loadedInvoice.type}
            </Badge>

            {/* Document Header details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 border-b border-slate-150 pb-6 items-start">
              <div className="space-y-2">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
                  <div className="w-5 h-5 bg-white rounded-xs"></div>
                </div>
                <h3 className="text-sm font-black tracking-wider uppercase text-slate-900 mt-2">BHARAT DISTRIBUTION PVT LTD</h3>
                <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                  Industrial Logistics Hub, Sector-4, MIDC Area Chinchwad,<br />
                  Pune, Maharashtra, India - 411019<br />
                  <strong>GSTIN: 27AAAAA1111A1Z1</strong> | State Code: Maharashtra (27)
                </p>
              </div>

              <div className="sm:text-right space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mt-2">Tax Document Reference</span>
                <h4 className="text-base font-black text-blue-600 font-mono">{loadedInvoice.invoiceNo}</h4>
                <div className="text-[10.5px] font-medium text-slate-500 space-y-0.5">
                  <div>Document Date: <strong>{loadedInvoice.date}</strong></div>
                  <div>Payment Due Date: <strong>{loadedInvoice.dueDate}</strong></div>
                  <div>Compliance Mode: Regular GSTR-3B</div>
                </div>
              </div>
            </div>

            {/* Buyer and Consignee Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 py-6 border-b border-slate-150">
              <div className="space-y-1">
                <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-1">Details of Receiver / Billed To</span>
                <h5 className="font-bold text-slate-900 text-xs">{loadedInvoice.customerName}</h5>
                {customers.find(c => c.id === loadedInvoice.customerId) && (
                  <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                    {customers.find(c => c.id === loadedInvoice.customerId)?.address || 'MIDC Business Bay Area'}<br />
                    {customers.find(c => c.id === loadedInvoice.customerId)?.city || 'Mumbai'}, {customers.find(c => c.id === loadedInvoice.customerId)?.state || 'Maharashtra'}<br />
                    Contact: {customers.find(c => c.id === loadedInvoice.customerId)?.phone}
                  </p>
                )}
                <div className="text-[10.5px] font-mono font-bold mt-1 text-slate-700">
                  GSTIN: <span className="text-blue-600">{loadedInvoice.customerGstin || 'UNREGISTERED CONSUMER'}</span>
                </div>
              </div>

              <div className="space-y-1 sm:text-right">
                <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-1">Details of Consignee / Shipped To</span>
                <h5 className="font-bold text-slate-900 text-xs">{loadedInvoice.customerName}</h5>
                {customers.find(c => c.id === loadedInvoice.customerId) && (
                  <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                    {customers.find(c => c.id === loadedInvoice.customerId)?.address || 'MIDC Business Bay Area'}<br />
                    {customers.find(c => c.id === loadedInvoice.customerId)?.city || 'Mumbai'}, {customers.find(c => c.id === loadedInvoice.customerId)?.state || 'Maharashtra'}<br />
                    State Code: {loadedInvoice.customerGstin ? loadedInvoice.customerGstin.substring(0, 2) : '27'}
                  </p>
                )}
              </div>
            </div>

            {/* Line Items Compliance Table */}
            <div className="py-6 overflow-x-auto">
              <table className="w-full text-left border-collapse text-[10.5px]">
                <thead className="bg-slate-50 text-[8px] uppercase font-bold text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5 border-b border-slate-150">#</th>
                    <th className="px-4 py-2.5 border-b border-slate-150">Description of Goods</th>
                    <th className="px-4 py-2.5 border-b border-slate-150">HSN Code</th>
                    <th className="px-4 py-2.5 border-b border-slate-150 font-mono text-right">Quantity</th>
                    <th className="px-4 py-2.5 border-b border-slate-150 font-mono text-right">Unit Rate (₹)</th>
                    <th className="px-4 py-2.5 border-b border-slate-150 text-right">Tax Slab</th>
                    <th className="px-4 py-2.5 border-b border-slate-150 text-right font-mono">Row Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {loadedInvoice.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-2.5 border-b border-slate-100">{idx + 1}</td>
                      <td className="px-4 py-2.5 border-b border-slate-100 font-bold text-slate-850">{item.name}</td>
                      <td className="px-4 py-2.5 border-b border-slate-100 font-mono">{item.hsnCode}</td>
                      <td className="px-4 py-2.5 border-b border-slate-100 font-mono text-right">{item.qty}</td>
                      <td className="px-4 py-2.5 border-b border-slate-100 font-mono text-right">₹{item.rate}</td>
                      <td className="px-4 py-2.5 border-b border-slate-100 text-right font-mono">{item.gstPercent}%</td>
                      <td className="px-4 py-2.5 border-b border-slate-100 text-right font-mono font-bold">₹{item.rate * item.qty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals & Tax splits summary */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-8 py-6 items-start border-t border-slate-150">
              <div className="sm:col-span-7 space-y-4 text-[10px] text-slate-500 leading-relaxed font-semibold">
                <div>
                  <span className="text-[8px] font-black uppercase text-slate-400 block mb-1">Company Remittance Bank Ledger</span>
                  <p className="font-mono bg-slate-50 p-2.5 border rounded-lg text-slate-700">
                    SBI A/C: {loadedInvoice.bankDetails || 'State Bank of India | IFSC: SBIN0000214 | A/C: 382451000951'}
                  </p>
                </div>
                <div>
                  <span className="text-[8px] font-black uppercase text-slate-400 block mb-1">Terms, Declarations &amp; Remarks</span>
                  <p className="bg-slate-50 p-2.5 border rounded-lg whitespace-pre-line text-slate-600">
                    {loadedInvoice.paymentTerms || '1. Standard GSTR-1 compliance terms lock.\n2. Invoice requires clearance.'}
                  </p>
                </div>
              </div>

              <div className="sm:col-span-5 text-xs font-semibold text-slate-650 space-y-2 text-right">
                <div className="flex justify-between">
                  <span>Gross Subtotal:</span>
                  <span className="font-mono">₹{loadedInvoice.subtotal.toLocaleString('en-IN')}</span>
                </div>
                {loadedInvoice.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Cash Discount:</span>
                    <span className="font-mono">-₹{loadedInvoice.discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {loadedInvoice.igst > 0 ? (
                  <div className="flex justify-between">
                    <span>Integrated GST (IGST @ 18%):</span>
                    <span className="font-mono">₹{loadedInvoice.igst.toLocaleString('en-IN')}</span>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between">
                      <span>Central GST (CGST @ 9%):</span>
                      <span className="font-mono">₹{loadedInvoice.cgst.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>State GST (SGST @ 9%):</span>
                      <span className="font-mono">₹{loadedInvoice.sgst.toLocaleString('en-IN')}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between text-sm font-black text-slate-900 pt-2 border-t border-dashed border-slate-200">
                  <span>NET PAYABLE INVOICE TOTAL</span>
                  <span className="font-mono text-base text-blue-600">₹{loadedInvoice.total.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Regulatory HSN Summary Split */}
            <div className="border-t border-slate-200 pt-6 space-y-2.5 text-[9.5px]">
              <span className="text-[8px] font-black uppercase text-slate-400 block tracking-wider">HSN Compliance Summary Code Breakdown</span>
              <div className="border rounded-lg overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 font-bold text-slate-400 text-[8px] uppercase">
                    <tr>
                      <th className="px-3 py-1.5 border-b">HSN Code</th>
                      <th className="px-3 py-1.5 border-b font-mono">Taxable Base Amount (₹)</th>
                      <th className="px-3 py-1.5 border-b text-right">Central Tax Rate</th>
                      <th className="px-3 py-1.5 border-b text-right font-mono">CGST Amount (₹)</th>
                      <th className="px-3 py-1.5 border-b text-right">State Tax Rate</th>
                      <th className="px-3 py-1.5 border-b text-right font-mono">SGST Amount (₹)</th>
                      <th className="px-3 py-1.5 border-b text-right font-mono">Total Tax (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y font-medium text-slate-600">
                    {hsnSummary.map((sum, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-1.5 font-mono">{sum.hsn}</td>
                        <td className="px-3 py-1.5 font-mono">₹{sum.base}</td>
                        <td className="px-3 py-1.5 text-right">{(sum.rate / 2)}%</td>
                        <td className="px-3 py-1.5 text-right font-mono">₹{Math.round(sum.taxAmount / 2)}</td>
                        <td className="px-3 py-1.5 text-right">{(sum.rate / 2)}%</td>
                        <td className="px-3 py-1.5 text-right font-mono">₹{Math.round(sum.taxAmount / 2)}</td>
                        <td className="px-3 py-1.5 text-right font-mono font-bold">₹{sum.taxAmount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Authorised Certification Signatures */}
            <div className="grid grid-cols-2 gap-8 pt-10 text-[9.5px] items-end font-semibold">
              <div className="space-y-4">
                <div className="text-slate-400">Receiver's Signatory Seal</div>
                <div className="border-b border-slate-300 w-36"></div>
              </div>
              <div className="text-right space-y-4 flex flex-col items-end">
                <div className="text-slate-400">for Bharat Industrial Distribution Pvt Ltd</div>
                <div className="h-6"></div>
                <div className="text-[8.5px] text-slate-400">Authorised Signatory Compliance Seal</div>
                <div className="border-b border-slate-300 w-44"></div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
