import React, { useState, useMemo } from 'react';
import { useInventory, Customer } from '../../context/InventoryContext';
import { useApp } from '../../context/AppContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useToast } from '../ui/Toast';
import {
  Landmark, CreditCard, DollarSign, Search, Plus, Filter, ArrowUpRight, ArrowDownLeft,
  Calendar, CheckSquare, ChevronRight, CheckCircle, RefreshCw, X, Receipt, Printer, Trash2
} from 'lucide-react';

interface SettleReceipt {
  id: string;
  receiptNo: string;
  customerId: string;
  customerName: string;
  amount: number;
  date: string;
  paymentMode: 'UPI' | 'NEFT/RTGS' | 'Cash' | 'Corporate Credit Card' | 'Cheque';
  depositBank: string;
  refNumber: string;
  notes?: string;
  status: 'Cleared' | 'Pending Bank' | 'Cancelled';
}

export const Payments: React.FC = () => {
  const { customers, setCustomers, showToast } = useInventory();
  const { addAuditLog } = useApp();

  const [activeTab, setActiveTab] = useState<'receipt-ledger' | 'outstanding-balances'>('receipt-ledger');
  const [searchTerm, setSearchTerm] = useState('');
  const [isReceiving, setIsReceiving] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<SettleReceipt | null>(null);

  // Repayment Form state
  const [formCustomerId, setFormCustomerId] = useState('');
  const [formAmount, setFormAmount] = useState(0);
  const [formMode, setFormMode] = useState<'UPI' | 'NEFT/RTGS' | 'Cash' | 'Corporate Credit Card' | 'Cheque'>('UPI');
  const [formBank, setFormBank] = useState('State Bank of India (SBI-HQ)');
  const [formRefNo, setFormRefNo] = useState('');
  const [formNotes, setFormNotes] = useState('Monthly commercial credit clearance.');

  // Simulated Settle Receipt Ledger
  const [receipts, setReceipts] = useState<SettleReceipt[]>([
    {
      id: 'REC-201',
      receiptNo: 'REC-2026-0201',
      customerId: 'cust-1',
      customerName: 'sai Prasad Retailers',
      amount: 12000,
      date: '2026-06-25',
      paymentMode: 'NEFT/RTGS',
      depositBank: 'HDFC Bank (Commercial)',
      refNumber: 'TXN82749501192',
      notes: 'Cleared part invoice INV-2026-0015',
      status: 'Cleared'
    },
    {
      id: 'REC-202',
      receiptNo: 'REC-2026-0202',
      customerId: 'cust-3',
      customerName: 'Aarav Enterprise Pune',
      amount: 4500,
      date: '2026-06-28',
      paymentMode: 'UPI',
      depositBank: 'State Bank of India (SBI-HQ)',
      refNumber: 'UPI90224155102',
      notes: 'POS Spot QR Settlement',
      status: 'Cleared'
    }
  ]);

  // Aggregate stats
  const paymentsStats = useMemo(() => {
    const totalCollected = receipts.filter(r => r.status === 'Cleared').reduce((sum, r) => sum + r.amount, 0);
    const totalOutstanding = customers.reduce((sum, c) => sum + (c.outstandingBalance || 0), 0);
    const partnersWithDebt = customers.filter(c => (c.outstandingBalance || 0) > 0).length;

    return { totalCollected, totalOutstanding, partnersWithDebt };
  }, [receipts, customers]);

  // Filtered Receipts Ledger
  const filteredReceipts = useMemo(() => {
    return receipts.filter((r) => {
      const matchSearch =
        r.receiptNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.refNumber.includes(searchTerm);
      return matchSearch;
    });
  }, [receipts, searchTerm]);

  // Filtered Outstanding Customers
  const filteredDebtors = useMemo(() => {
    return customers.filter((c) => {
      const isDebtor = (c.outstandingBalance || 0) > 0;
      const matchSearch =
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone.includes(searchTerm);
      return isDebtor && matchSearch;
    });
  }, [customers, searchTerm]);

  // Handle Outstanding Settle Click
  const handleOpenSettleForm = (cust: Customer) => {
    setFormCustomerId(cust.id);
    setFormAmount(cust.outstandingBalance || 0);
    setFormRefNo(`UPI${Date.now().toString().substring(5)}`);
    setIsReceiving(true);
  };

  const handleSettleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCustomerId) return;

    const matchedCust = customers.find((c) => c.id === formCustomerId);
    if (!matchedCust) return;

    if (formAmount <= 0) {
      showToast('Validation Error', 'Repayment settlement amount must be positive.', 'error');
      return;
    }

    if (formAmount > (matchedCust.outstandingBalance || 0)) {
      showToast(
        'Warning',
        `Settlement ₹${formAmount} exceeds outstanding debt balance of ₹${matchedCust.outstandingBalance}. Adjusting to clear entire debt.`,
        'info'
      );
    }

    const clearAmount = Math.min(formAmount, matchedCust.outstandingBalance || 0);

    // Update Customer's Outstanding Debt Balance
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id === formCustomerId) {
          const nextBal = Math.max(0, (c.outstandingBalance || 0) - clearAmount);
          return { ...c, outstandingBalance: nextBal };
        }
        return c;
      })
    );

    // Create Settle Receipt Record
    const receiptNumber = `REC-2026-0${200 + receipts.length + 1}`;
    const newRec: SettleReceipt = {
      id: `REC-${Date.now().toString().substring(10)}`,
      receiptNo: receiptNumber,
      customerId: formCustomerId,
      customerName: matchedCust.name,
      amount: clearAmount,
      date: new Date().toISOString().split('T')[0],
      paymentMode: formMode,
      depositBank: formBank,
      refNumber: formRefNo || `REF${Date.now().toString().substring(6)}`,
      notes: formNotes,
      status: 'Cleared'
    };

    setReceipts((prev) => [newRec, ...prev]);

    addAuditLog(
      'Credit Debt Settled',
      `Processed repayment of ₹${clearAmount.toLocaleString('en-IN')} for ${matchedCust.name} via ${formMode}. Verified deposit at ${formBank}.`,
      'medium'
    );

    showToast(
      'Payment Received',
      `Credited ₹${clearAmount.toLocaleString('en-IN')} to ${matchedCust.name}'s balance.`,
      'success'
    );

    setIsReceiving(false);
    setSelectedReceipt(newRec);
    // Reset Form
    setFormCustomerId('');
    setFormAmount(0);
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-400">Payments &amp; Credit Ledger</h2>
          <p className="text-xl font-black text-slate-900 dark:text-white mt-1">Settle &amp; Debt Clearance Hub</p>
        </div>

        {activeTab === 'receipt-ledger' && !isReceiving && (
          <Button size="xs" className="gap-1.5 h-8 text-[11px]" onClick={() => setIsReceiving(true)}>
            <Plus className="w-4 h-4" /> Receive Credit Clearance
          </Button>
        )}
      </div>

      {/* DASHBOARD METRICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card variant="glass">
          <CardContent className="p-4 space-y-1">
            <span className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-1">
              <Landmark className="w-3.5 h-3.5 text-blue-500" /> Cleared Collections
            </span>
            <div className="text-xl font-black text-blue-650 dark:text-blue-400">
              ₹{paymentsStats.totalCollected.toLocaleString('en-IN')}
            </div>
            <p className="text-[9px] text-slate-450">Settle-verified deposit records</p>
          </CardContent>
        </Card>

        <Card variant="glass">
          <CardContent className="p-4 space-y-1">
            <span className="text-[10px] font-black uppercase text-rose-500 flex items-center gap-1">
              <CreditCard className="w-3.5 h-3.5 text-rose-500" /> Total Outstanding Debt
            </span>
            <div className="text-xl font-black text-rose-600 dark:text-rose-450 font-mono">
              ₹{paymentsStats.totalOutstanding.toLocaleString('en-IN')}
            </div>
            <p className="text-[9px] text-slate-450">Invoiced debit balances in CRM</p>
          </CardContent>
        </Card>

        <Card variant="glass">
          <CardContent className="p-4 space-y-1">
            <span className="text-[10px] font-black uppercase text-amber-500 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-amber-500" /> Active Debtors
            </span>
            <div className="text-xl font-black text-slate-900 dark:text-white">
              {paymentsStats.partnersWithDebt} Corporate Partners
            </div>
            <p className="text-[9px] text-slate-450">Accounts exceeding limit buffers</p>
          </CardContent>
        </Card>
      </div>

      {/* DIRECTORY VIEW NAVIGATION */}
      {!isReceiving && (
        <Card variant="default">
          <div className="flex border-b border-slate-100 dark:border-slate-900 px-4 pt-3 gap-3">
            <button
              onClick={() => { setActiveTab('receipt-ledger'); setSearchTerm(''); }}
              className={`cursor-pointer pb-2 text-[11px] font-black uppercase tracking-wider border-b-2 transition-colors ${
                activeTab === 'receipt-ledger' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              Receipt Ledger
            </button>
            <button
              onClick={() => { setActiveTab('outstanding-balances'); setSearchTerm(''); }}
              className={`cursor-pointer pb-2 text-[11px] font-black uppercase tracking-wider border-b-2 transition-colors ${
                activeTab === 'outstanding-balances' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              Outstanding Balances ({paymentsStats.partnersWithDebt})
            </button>
          </div>

          {/* Search Bar */}
          <div className="p-3 bg-slate-50/50 dark:bg-slate-900/10 border-b border-slate-100 dark:border-slate-900">
            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-2.5 py-1.5 flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={
                  activeTab === 'receipt-ledger'
                    ? 'Search receipt ledger by No, customer, txn reference...'
                    : 'Search outstanding debtor accounts...'
                }
                className="w-full bg-transparent border-0 outline-none text-xs text-slate-850 dark:text-slate-150"
              />
            </div>
          </div>

          <CardContent className="p-0 overflow-x-auto">
            {activeTab === 'receipt-ledger' ? (
              // receipts list
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50/60 dark:bg-slate-900/60 text-[9px] uppercase font-bold text-slate-400">
                  <tr>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900">Receipt No</th>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900">Corporate Buyer</th>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900">Settle Amount</th>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900">Receipt Date</th>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900">Repay Mode</th>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900 font-mono">Reference No</th>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-900 text-xs font-semibold">
                  {filteredReceipts.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-12 text-slate-400 font-mono">
                        No repayment collection receipts logged in directory.
                      </td>
                    </tr>
                  ) : (
                    filteredReceipts.map((rec) => (
                      <tr
                        key={rec.id}
                        onClick={() => setSelectedReceipt(rec)}
                        className="cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors text-slate-850 dark:text-slate-150"
                      >
                        <td className="px-4 py-3 font-mono text-blue-600 dark:text-blue-450 font-black">
                          {rec.receiptNo}
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                          {rec.customerName}
                        </td>
                        <td className="px-4 py-3 font-mono font-black text-emerald-600">
                          ₹{rec.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          {rec.date}
                        </td>
                        <td className="px-4 py-3">
                          <Badge className="text-[8px] py-0">{rec.paymentMode}</Badge>
                        </td>
                        <td className="px-4 py-3 font-mono text-[10.5px] text-slate-450">
                          {rec.refNumber}
                        </td>
                        <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                          <Button size="xs" variant="outline" className="h-7 text-[10px] gap-1" onClick={() => setSelectedReceipt(rec)}>
                            <Receipt className="w-3 h-3 text-blue-600" /> Print Slip
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            ) : (
              // outstanding list
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50/60 dark:bg-slate-900/60 text-[9px] uppercase font-bold text-slate-400">
                  <tr>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900">Partner Account</th>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900 font-mono">Mobile</th>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900 font-mono">Credit Buffer Limit</th>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900 font-mono">Outstanding Debt</th>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900">Billing Tier</th>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900 text-right">Repayment Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-900 text-xs font-semibold">
                  {filteredDebtors.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-slate-400 font-mono">
                        No partner accounts are currently carrying negative outstanding balances.
                      </td>
                    </tr>
                  ) : (
                    filteredDebtors.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/50 text-slate-850 dark:text-slate-150">
                        <td className="px-4 py-3">
                          <strong className="text-slate-900 dark:text-white block">{c.name}</strong>
                          <span className="text-[10px] text-slate-400 block mt-0.5">ID: {c.id} | {c.city}, {c.state}</span>
                        </td>
                        <td className="px-4 py-3 font-mono">{c.phone}</td>
                        <td className="px-4 py-3 font-mono text-slate-450">₹{(c.creditLimit || 50000).toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3 font-mono text-rose-500 font-black">
                          ₹{(c.outstandingBalance || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3">
                          <Badge className="text-[8px] py-0">{c.group || 'Retail'}</Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button size="xs" className="h-7 text-[10px] gap-1 bg-emerald-600 hover:bg-emerald-700" onClick={() => handleOpenSettleForm(c)}>
                            Receive Settle <ArrowDownLeft className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      )}

      {/* REPAYMENT DOCKET COMPILING FORM */}
      {isReceiving && (
        <Card variant="default">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900 flex flex-row justify-between items-center bg-slate-50/40 dark:bg-slate-900/10">
            <div>
              <CardTitle className="text-xs font-black uppercase tracking-wider">
                Compile Collection Settle Slip
              </CardTitle>
              <CardDescription className="text-[10px]">
                Receive and reconcile outstanding partner credit debt
              </CardDescription>
            </div>
            <button onClick={() => setIsReceiving(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </CardHeader>

          <form onSubmit={handleSettleSubmit}>
            <CardContent className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Customer with debt */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Debtor Corporate Account</label>
                  <select
                    value={formCustomerId}
                    onChange={(e) => {
                      setFormCustomerId(e.target.value);
                      const matched = customers.find(c => c.id === e.target.value);
                      if (matched) setFormAmount(matched.outstandingBalance || 0);
                    }}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none font-bold"
                  >
                    <option value="">Choose debtor account...</option>
                    {customers.filter(c => (c.outstandingBalance || 0) > 0).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} (Debt: ₹{(c.outstandingBalance || 0).toLocaleString('en-IN')})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Settle amount */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Receive Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={formAmount}
                    onChange={(e) => setFormAmount(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none font-mono font-bold"
                  />
                </div>

                {/* Remit Mode */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Collection Payment Mode</label>
                  <select
                    value={formMode}
                    onChange={(e) => setFormMode(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none font-bold"
                  >
                    <option value="UPI">UPI Digital Payment</option>
                    <option value="NEFT/RTGS">NEFT / RTGS Wire</option>
                    <option value="Cash">Physical Cash Settle</option>
                    <option value="Corporate Credit Card">Corporate Credit Card</option>
                    <option value="Cheque">Standard Bank Cheque</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Bank account */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Deposit Bank Account</label>
                  <select
                    value={formBank}
                    onChange={(e) => setFormBank(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none font-semibold"
                  >
                    <option value="State Bank of India (SBI-HQ)">State Bank of India (SBI-HQ)</option>
                    <option value="HDFC Bank (Commercial)">HDFC Bank (Commercial)</option>
                    <option value="ICICI Bank Terminal">ICICI Bank Terminal</option>
                    <option value="Physical Safe Cash Vault">Physical Safe Cash Vault</option>
                  </select>
                </div>

                {/* Transaction reference */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Audit Bank Reference ID / UPI RRN</label>
                  <input
                    type="text"
                    required
                    value={formRefNo}
                    onChange={(e) => setFormRefNo(e.target.value)}
                    placeholder="e.g. UPI8274950119"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none font-mono font-semibold"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Cashier Reconcile Memo</label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>
            </CardContent>

            <div className="p-4 border-t border-slate-100 dark:border-slate-900 flex justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/30">
              <Button variant="outline" size="xs" type="button" onClick={() => setIsReceiving(false)}>Cancel</Button>
              <Button size="xs" className="bg-emerald-650 hover:bg-emerald-700 h-8" type="submit">Verify &amp; Reconcile Settle</Button>
            </div>
          </form>
        </Card>
      )}

      {/* PRINTABLE PAYMENT RECEIPT POPUP */}
      {selectedReceipt && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl relative overflow-hidden">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                  <Receipt className="w-4 h-4 text-emerald-600" />
                  <span>Collection Reconciled Slip</span>
                </CardTitle>
                <CardDescription className="text-[10px]">Payment Receipt Slip</CardDescription>
              </div>
              <button onClick={() => setSelectedReceipt(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </CardHeader>

            <CardContent className="p-6 text-slate-800 font-mono text-xs space-y-4 max-h-[350px] overflow-y-auto bg-green-500/5 select-text">
              <div className="text-center space-y-1 pb-3 border-b border-dashed border-slate-200 dark:border-slate-800">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-white">BHARAT ERP FINANCE</h4>
                <p className="text-[9px] text-slate-500">MUMBAI RECONCILIATION SECTOR</p>
                <p className="text-[9px] text-slate-500">PH: +91 98765 43210</p>
              </div>

              <div className="space-y-1.5 font-semibold">
                <div>Receipt No: <strong className="text-slate-950 dark:text-white font-mono">{selectedReceipt.receiptNo}</strong></div>
                <div>Clearing Date: {selectedReceipt.date}</div>
                <div>Corporate Buyer: {selectedReceipt.customerName}</div>
                <div className="border-t border-b border-dashed border-slate-250 py-2 my-2 flex justify-between items-center text-[13px] text-emerald-600 font-black">
                  <span>AMOUNT RECEIVED:</span>
                  <span>₹{selectedReceipt.amount.toLocaleString('en-IN')}</span>
                </div>
                <div>Payment Mode: {selectedReceipt.paymentMode}</div>
                <div>Deposit Bank: {selectedReceipt.depositBank}</div>
                <div>Txn Reference RRN: <span className="font-mono text-blue-600">{selectedReceipt.refNumber}</span></div>
                <div>Memo / Note: {selectedReceipt.notes}</div>
              </div>

              <div className="text-center space-y-1 border-t border-dashed border-slate-200 pt-3 text-[9px] text-slate-400 italic">
                Verified collection. Outstanding balance decremented.<br />
                System validated digital remittance.
              </div>
            </CardContent>

            <div className="p-4 border-t border-slate-100 dark:border-slate-900 flex gap-2 bg-slate-50/50 dark:bg-slate-900/30">
              <Button variant="outline" size="xs" className="w-full" onClick={() => setSelectedReceipt(null)}>Close Slip</Button>
              <Button size="xs" className="w-full gap-1.5" onClick={() => {
                showToast('ESC/POS Command', 'Triggered virtual ESC/POS receipt printer spool.', 'success');
                setSelectedReceipt(null);
              }}>
                <Printer className="w-3.5 h-3.5" /> Print Receipt
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
