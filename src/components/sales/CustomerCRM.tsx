import React, { useState, useMemo } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { useApp } from '../../context/AppContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useToast } from '../ui/Toast';
import {
  Users, Search, Plus, Filter, Download, Upload, Merge, Trash2, Edit2, Archive,
  ShieldCheck, Phone, Mail, MapPin, Landmark, Award, ClipboardList, CheckCircle,
  FileSpreadsheet, ArrowUpRight, ArrowDownLeft, RefreshCw, X
} from 'lucide-react';

export const CustomerCRM: React.FC = () => {
  const { customers, salesOrders, showToast } = useInventory();
  const { addAuditLog } = useApp();

  // Selected customer state for ledger/edit
  const [activeTab, setActiveTab] = useState<'all' | 'groups' | 'ledger'>('all');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('All');
  const [outstandingOnly, setOutstandingOnly] = useState(false);

  // CRM Modals
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [isMergeOpen, setIsMergeOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any | null>(null);

  // Form Fields
  const [customerForm, setCustomerForm] = useState({
    name: '',
    phone: '',
    email: '',
    gstin: '',
    address: '',
    city: '',
    state: 'Maharashtra',
    pincode: '',
    creditLimit: 50000,
    outstandingBalance: 0,
    group: 'Retail',
    loyaltyPoints: 0,
    notes: '',
    status: 'Active' as 'Active' | 'Archived'
  });

  // Merge Duplicate Fields
  const [mergeSourceId, setMergeSourceId] = useState('');
  const [mergeTargetId, setMergeTargetId] = useState('');

  // Local Customer Override list for high-fidelity client-only updates
  const [localCustomers, setLocalCustomers] = useState<any[]>([]);

  // Sync state between context customers & local overrides
  const allCustomers = useMemo(() => {
    const merged = [...customers];
    localCustomers.forEach((lc) => {
      const idx = merged.findIndex((c) => c.id === lc.id);
      if (idx !== -1) {
        merged[idx] = { ...merged[idx], ...lc };
      } else {
        merged.push(lc);
      }
    });
    return merged;
  }, [customers, localCustomers]);

  // CRM Analytics KPI calculations
  const crmStats = useMemo(() => {
    let totalOutstanding = 0;
    let totalLoyaltyPoints = 0;
    let highValueCount = 0;

    allCustomers.forEach((c) => {
      // Outstanding mapping - default to simulated outstanding if not present
      const outstanding = c.outstandingBalance || (c.id.charCodeAt(c.id.length - 1) % 5 === 0 ? 12400 : 0);
      totalOutstanding += outstanding;
      const points = c.loyaltyPoints || (c.id.charCodeAt(c.id.length - 1) % 4 === 0 ? 320 : 50);
      totalLoyaltyPoints += points;
      if (outstanding > 15000) highValueCount++;
    });

    return {
      totalOutstanding,
      totalLoyaltyPoints,
      highValueCount,
      totalCount: allCustomers.length
    };
  }, [allCustomers]);

  // Filtered customer selector
  const filteredCustomers = useMemo(() => {
    return allCustomers.filter((c) => {
      const matchSearch =
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone.includes(searchTerm) ||
        (c.gstin && c.gstin.toLowerCase().includes(searchTerm.toLowerCase())) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase());

      const outstanding = c.outstandingBalance || (c.id.charCodeAt(c.id.length - 1) % 5 === 0 ? 12400 : 0);
      const groupType = c.group || (c.gstin ? 'Wholesale' : 'Retail');
      const matchGroup = selectedGroup === 'All' || groupType === selectedGroup;
      const matchOutstanding = !outstandingOnly || outstanding > 0;

      return matchSearch && matchGroup && matchOutstanding;
    });
  }, [allCustomers, searchTerm, selectedGroup, outstandingOnly]);

  const selectedCustomerDetails = useMemo(() => {
    if (!selectedCustomerId) return null;
    const cust = allCustomers.find((c) => c.id === selectedCustomerId);
    if (!cust) return null;

    // Simulate structured historical orders
    const history = salesOrders.filter((s) => s.customerName === cust.name || (selectedCustomerId === 'cust-1' && s.customerName.includes('Enterprises')));
    const outstanding = cust.outstandingBalance || (cust.id.charCodeAt(cust.id.length - 1) % 5 === 0 ? 12400 : 0);
    const points = cust.loyaltyPoints || (cust.id.charCodeAt(cust.id.length - 1) % 4 === 0 ? 320 : 50);
    const groupType = cust.group || (cust.gstin ? 'Wholesale' : 'Retail');

    return {
      ...cust,
      history,
      outstanding,
      loyaltyPoints: points,
      group: groupType,
      creditLimit: cust.creditLimit || 100000,
      notes: cust.notes || 'Reliable corporate distributor, monthly billing reconciliation cycle.',
      tags: cust.tags || [groupType, cust.state]
    };
  }, [selectedCustomerId, allCustomers, salesOrders]);

  // CRM Actions
  const handleOpenAdd = () => {
    setEditingCustomer(null);
    setCustomerForm({
      name: '',
      phone: '',
      email: '',
      gstin: '',
      address: '',
      city: '',
      state: 'Maharashtra',
      pincode: '',
      creditLimit: 50000,
      outstandingBalance: 0,
      group: 'Retail',
      loyaltyPoints: 0,
      notes: '',
      status: 'Active'
    });
    setIsAddEditOpen(true);
  };

  const handleOpenEdit = (cust: any) => {
    const outstanding = cust.outstandingBalance || (cust.id.charCodeAt(cust.id.length - 1) % 5 === 0 ? 12400 : 0);
    const points = cust.loyaltyPoints || (cust.id.charCodeAt(cust.id.length - 1) % 4 === 0 ? 320 : 50);
    const groupType = cust.group || (cust.gstin ? 'Wholesale' : 'Retail');

    setEditingCustomer(cust);
    setCustomerForm({
      name: cust.name,
      phone: cust.phone,
      email: cust.email,
      gstin: cust.gstin || '',
      address: cust.address,
      city: cust.city,
      state: cust.state,
      pincode: cust.pincode || '',
      creditLimit: cust.creditLimit || 100000,
      outstandingBalance: outstanding,
      group: groupType,
      loyaltyPoints: points,
      notes: cust.notes || '',
      status: cust.status || 'Active'
    });
    setIsAddEditOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerForm.name || !customerForm.phone) {
      showToast('Validation Error', 'Name and phone are required fields.', 'error');
      return;
    }

    if (editingCustomer) {
      // Update
      const updated = {
        ...editingCustomer,
        ...customerForm
      };
      setLocalCustomers((prev) => {
        const index = prev.findIndex((c) => c.id === editingCustomer.id);
        if (index !== -1) {
          const next = [...prev];
          next[index] = updated;
          return next;
        }
        return [...prev, updated];
      });
      addAuditLog(
        'CRM Profile Updated',
        `Updated details for customer account: ${customerForm.name} (ID: ${editingCustomer.id})`,
        'low'
      );
      showToast('Success', 'Customer registry profile updated successfully.', 'success');
    } else {
      // Create
      const newCust = {
        id: `cust-${Date.now().toString().substring(8)}`,
        ...customerForm
      };
      setLocalCustomers((prev) => [newCust, ...prev]);
      addAuditLog(
        'CRM Customer Added',
        `Added new commercial client profile for ${customerForm.name} (GSTIN: ${customerForm.gstin || 'N/A'})`,
        'medium'
      );
      showToast('Success', `${customerForm.name} added to client accounts.`, 'success');
    }
    setIsAddEditOpen(false);
  };

  const handleArchive = (id: string, name: string) => {
    const updated = { id, status: 'Archived' };
    setLocalCustomers((prev) => {
      const idx = prev.findIndex((c) => c.id === id);
      if (idx !== -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], ...updated };
        return next;
      }
      return [...prev, updated];
    });
    addAuditLog('CRM Profile Archived', `Customer profile ${name} (ID: ${id}) moved to Archives.`, 'low');
    showToast('Profile Archived', `${name} cataloged as inactive.`, 'info');
  };

  const handleMergeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mergeSourceId || !mergeTargetId || mergeSourceId === mergeTargetId) {
      showToast('Merge Error', 'Please select two distinct customer profiles to merge.', 'error');
      return;
    }

    const source = allCustomers.find((c) => c.id === mergeSourceId);
    const target = allCustomers.find((c) => c.id === mergeTargetId);

    if (!source || !target) return;

    // Simulate merging
    const mergedTarget = {
      ...target,
      outstandingBalance: (target.outstandingBalance || 0) + (source.outstandingBalance || 0),
      loyaltyPoints: (target.loyaltyPoints || 0) + (source.loyaltyPoints || 0),
      notes: `${target.notes || ''} | Merged with ${source.name} (GSTIN: ${source.gstin || 'N/A'}).`
    };

    const archivedSource = {
      ...source,
      status: 'Archived' as const,
      notes: `Account merged into target profile: ${target.name} (ID: ${target.id})`
    };

    setLocalCustomers((prev) => {
      const filtered = prev.filter((c) => c.id !== source.id && c.id !== target.id);
      return [...filtered, mergedTarget, archivedSource];
    });

    addAuditLog(
      'CRM Accounts Merged',
      `Merged duplicate customer accounts: ${source.name} merged into ${target.name}. Consolidated balances and loyalty ledgers.`,
      'high'
    );
    showToast('Accounts Merged', `Successfully consolidated ${source.name} into ${target.name}.`, 'success');
    setIsMergeOpen(false);
  };

  // CSV Exporter
  const exportCRMtoCSV = () => {
    const headers = ['Customer ID', 'Customer Name', 'Customer Group', 'Phone', 'Email', 'GSTIN', 'Outstanding Balance (₹)', 'Credit Limit (₹)', 'Loyalty Points', 'Address', 'City', 'State'];
    const rows = filteredCustomers.map((c) => {
      const outstanding = c.outstandingBalance || (c.id.charCodeAt(c.id.length - 1) % 5 === 0 ? 12400 : 0);
      const points = c.loyaltyPoints || (c.id.charCodeAt(c.id.length - 1) % 4 === 0 ? 320 : 50);
      const groupType = c.group || (c.gstin ? 'Wholesale' : 'Retail');
      return [
        c.id,
        c.name,
        groupType,
        c.phone,
        c.email,
        c.gstin || 'N/A',
        outstanding,
        c.creditLimit || 50000,
        points,
        c.address,
        c.city,
        c.state
      ];
    });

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
    link.setAttribute('download', `Bharat_CRM_Directory_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('CRM Exported', `${filteredCustomers.length} client files downloaded successfully.`, 'success');
  };

  // Import mock tool
  const handleMockImport = () => {
    // Generate 3 mock bulk business files
    const importedList = [
      {
        id: `cust-imp-1`,
        name: 'Mahalaxmi Foods Pune',
        phone: '+91 94220 89012',
        email: 'billing@mahalaxmifoods.com',
        gstin: '27PUNEFOODS12M1',
        address: 'Sector 4, GIDC Ind Area, Chinchwad',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411019',
        creditLimit: 200000,
        outstandingBalance: 45000,
        group: 'Wholesale',
        loyaltyPoints: 1250,
        notes: 'Bulk flour & spices regional wholesale distribution partner.'
      },
      {
        id: `cust-imp-2`,
        name: 'Rajesh Kirana Store Thane',
        phone: '+91 98214 55667',
        email: 'rajeshkirana@gmail.com',
        gstin: '',
        address: 'Shanti Sadan Bldg, Station Road',
        city: 'Thane',
        state: 'Maharashtra',
        pincode: '400601',
        creditLimit: 30000,
        outstandingBalance: 2400,
        group: 'Retail',
        loyaltyPoints: 480,
        notes: 'Steady local retail grocery store.'
      }
    ];

    setLocalCustomers((prev) => [...prev, ...importedList]);
    addAuditLog('CRM CSV Imported', 'Imported commercial client files from external spreadsheet template.', 'medium');
    showToast('Import Complete', 'Parsed and cataloged 2 new commercial account folders.', 'success');
    setIsImportOpen(false);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Top Banner KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card variant="glass">
          <CardContent className="p-4 space-y-1">
            <span className="text-[10px] font-black uppercase text-slate-400">Total CRM Database</span>
            <div className="text-xl font-black text-slate-900 dark:text-white flex items-baseline gap-2">
              <span>{crmStats.totalCount} Accounts</span>
            </div>
            <p className="text-[9px] text-slate-400">Active commercial files</p>
          </CardContent>
        </Card>

        <Card variant="glass">
          <CardContent className="p-4 space-y-1">
            <span className="text-[10px] font-black uppercase text-rose-500">Outstanding Receivables</span>
            <div className="text-xl font-black text-rose-600 dark:text-rose-400">
              ₹{crmStats.totalOutstanding.toLocaleString('en-IN')}
            </div>
            <p className="text-[9px] text-slate-400">Ledger debit books balances</p>
          </CardContent>
        </Card>

        <Card variant="glass">
          <CardContent className="p-4 space-y-1">
            <span className="text-[10px] font-black uppercase text-purple-500">Total Customer Loyalty</span>
            <div className="text-xl font-black text-purple-600 dark:text-purple-400">
              {crmStats.totalLoyaltyPoints.toLocaleString('en-IN')} Pts
            </div>
            <p className="text-[9px] text-slate-400">Consolidated loyalty pools</p>
          </CardContent>
        </Card>

        <Card variant="glass">
          <CardContent className="p-4 space-y-1">
            <span className="text-[10px] font-black uppercase text-amber-500">Credit Warning Files</span>
            <div className="text-xl font-black text-amber-600 dark:text-amber-400">
              {crmStats.highValueCount} Accounts
            </div>
            <p className="text-[9px] text-slate-400">Outstanding &gt; ₹15,000 threshold</p>
          </CardContent>
        </Card>
      </div>

      {/* Primary CRM Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Customer Directory Ledger */}
        <div className="lg:col-span-8 space-y-4">
          <Card variant="default">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span>Customer Directory</span>
                </CardTitle>
                <CardDescription className="text-[10px]">
                  Real-time synchronization with active billing books and outstanding ledgers
                </CardDescription>
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-wrap gap-1.5 self-start">
                <Button size="xs" variant="default" className="text-[10px] h-7 gap-1" onClick={handleOpenAdd}>
                  <Plus className="w-3.5 h-3.5" /> Add Client
                </Button>
                <Button size="xs" variant="outline" className="text-[10px] h-7 gap-1" onClick={() => setIsMergeOpen(true)}>
                  <Merge className="w-3.5 h-3.5 text-blue-500" /> Merge
                </Button>
                <Button size="xs" variant="outline" className="text-[10px] h-7 gap-1" onClick={() => setIsImportOpen(true)}>
                  <Upload className="w-3.5 h-3.5 text-emerald-500" /> Import
                </Button>
                <Button size="xs" variant="outline" className="text-[10px] h-7 gap-1" onClick={exportCRMtoCSV}>
                  <Download className="w-3.5 h-3.5 text-indigo-500" /> Export
                </Button>
              </div>
            </CardHeader>

            {/* Filter toolbar */}
            <div className="p-3 bg-slate-50/50 dark:bg-slate-900/30 border-b border-slate-100 dark:border-slate-900 flex flex-col sm:flex-row gap-2">
              {/* Search */}
              <div className="flex-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search accounts by name, phone, email, GSTIN..."
                  className="w-full bg-transparent border-0 outline-none text-xs text-slate-850 dark:text-slate-150"
                />
              </div>

              {/* Category Filter */}
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none"
              >
                <option value="All">All Tiers</option>
                <option value="Retail">Retail Tier</option>
                <option value="Wholesale">Wholesale Tier</option>
                <option value="Distributor">Distributor Tier</option>
                <option value="Enterprise">Enterprise Tier</option>
              </select>

              {/* Outstanding Gating */}
              <button
                onClick={() => setOutstandingOnly(!outstandingOnly)}
                className={`cursor-pointer px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  outstandingOnly
                    ? 'bg-rose-500/10 border-rose-500 text-rose-600'
                    : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350'
                }`}
              >
                <Filter className="w-3 h-3" />
                <span>Debit Balances</span>
              </button>
            </div>

            <CardContent className="p-0 overflow-x-auto max-h-[500px]">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-55/60 dark:bg-slate-900/60 text-[9px] uppercase font-bold text-slate-400 sticky top-0 backdrop-blur-md z-10">
                  <tr>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900">Partner Details</th>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900">Tax Registration</th>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900">Account Tier</th>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900">Ledger Balance</th>
                    <th className="px-4 py-3 border-b border-slate-100 dark:border-slate-900 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-900 text-xs">
                  {filteredCustomers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-slate-400 font-medium font-mono">
                        No corporate client accounts matched active query filters.
                      </td>
                    </tr>
                  ) : (
                    filteredCustomers.map((cust) => {
                      const outstanding = cust.outstandingBalance || (cust.id.charCodeAt(cust.id.length - 1) % 5 === 0 ? 12400 : 0);
                      const points = cust.loyaltyPoints || (cust.id.charCodeAt(cust.id.length - 1) % 4 === 0 ? 320 : 50);
                      const groupType = cust.group || (cust.gstin ? 'Wholesale' : 'Retail');
                      const isArchived = cust.status === 'Archived';

                      return (
                        <tr 
                          key={cust.id} 
                          onClick={() => setSelectedCustomerId(cust.id)}
                          className={`cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors ${
                            selectedCustomerId === cust.id ? 'bg-blue-500/5 dark:bg-blue-500/5' : ''
                          } ${isArchived ? 'opacity-60' : ''}`}
                        >
                          <td className="px-4 py-3">
                            <div className="font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                              <span>{cust.name}</span>
                              {isArchived && <Badge variant="secondary" className="text-[8px] py-0">Archived</Badge>}
                            </div>
                            <div className="text-[10px] text-slate-400 font-medium mt-0.5">
                              {cust.city}, {cust.state} | {cust.phone}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            {cust.gstin ? (
                              <div className="font-mono text-[10px] font-bold text-blue-600 dark:text-blue-450 flex items-center gap-1">
                                <ShieldCheck className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                                <span>{cust.gstin}</span>
                              </div>
                            ) : (
                              <span className="text-[10px] text-slate-400 italic">Unregistered Consumer</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <Badge 
                              variant="outline" 
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                groupType === 'Wholesale' 
                                  ? 'bg-blue-500/5 text-blue-600 border-blue-500/20' 
                                  : groupType === 'Distributor'
                                  ? 'bg-purple-500/5 text-purple-600 border-purple-500/20'
                                  : groupType === 'Enterprise'
                                  ? 'bg-emerald-500/5 text-emerald-600 border-emerald-500/20'
                                  : 'bg-slate-500/5 text-slate-600 border-slate-500/20'
                              }`}
                            >
                              {groupType}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <div className={`font-black font-mono ${outstanding > 15000 ? 'text-rose-600' : outstanding > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                              ₹{outstanding.toLocaleString('en-IN')}
                            </div>
                            <div className="text-[9px] text-slate-400 mt-0.5 font-medium flex items-center gap-1">
                              <Award className="w-3 h-3 text-purple-500" />
                              <span>{points} Points</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex justify-end gap-1.5">
                              <Button
                                size="xs"
                                variant="outline"
                                className="h-7 w-7 p-0"
                                onClick={() => handleOpenEdit(cust)}
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                size="xs"
                                variant="outline"
                                className="h-7 w-7 p-0 hover:bg-rose-500/10 text-rose-600"
                                onClick={() => handleArchive(cust.id, cust.name)}
                                disabled={isArchived}
                              >
                                <Archive className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>

        {/* Selected Customer Detailed Ledger View */}
        <div className="lg:col-span-4">
          {selectedCustomerDetails ? (
            <Card variant="default">
              <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/20">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-wider text-blue-600">Customer Dossier</h3>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white mt-1">{selectedCustomerDetails.name}</h4>
                  </div>
                  <Badge variant="default" className="text-[8px] font-mono">{selectedCustomerDetails.id}</Badge>
                </div>
              </CardHeader>

              <CardContent className="p-4 space-y-4">
                {/* Contact Coordinates */}
                <div className="space-y-2.5 text-xs text-slate-650 dark:text-slate-350 border-b border-slate-100 dark:border-slate-900 pb-3">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-450 shrink-0" />
                    <span>{selectedCustomerDetails.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-450 shrink-0" />
                    <span>{selectedCustomerDetails.email}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-450 shrink-0 mt-0.5" />
                    <span>{selectedCustomerDetails.address}, {selectedCustomerDetails.city}, {selectedCustomerDetails.state} {selectedCustomerDetails.pincode && `- ${selectedCustomerDetails.pincode}`}</span>
                  </div>
                </div>

                {/* Account Balances */}
                <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-150 dark:border-slate-900">
                  <div>
                    <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 block">Ledger Outstanding</span>
                    <strong className="text-sm font-black text-slate-900 dark:text-white mt-1 block">
                      ₹{selectedCustomerDetails.outstanding.toLocaleString('en-IN')}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 block">Credit Limit Allowed</span>
                    <strong className="text-sm font-black text-slate-900 dark:text-white mt-1 block">
                      ₹{selectedCustomerDetails.creditLimit.toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>

                {/* Audit notes */}
                <div className="text-xs space-y-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 block">Ledger Compliance Remarks</span>
                  <p className="p-2.5 bg-yellow-500/5 border border-yellow-500/15 rounded-lg text-[11px] text-amber-800 dark:text-amber-450 font-medium italic">
                    "{selectedCustomerDetails.notes}"
                  </p>
                </div>

                {/* Customer Account Transaction Ledger */}
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-400 block">Recent Settlement Audit Ledger</span>
                  <div className="space-y-1.5 max-h-[180px] overflow-y-auto">
                    {selectedCustomerDetails.history.length === 0 ? (
                      <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 text-center text-[10px] text-slate-400">
                        No recent sales invoice files cleared under this profile.
                      </div>
                    ) : (
                      selectedCustomerDetails.history.map((order) => (
                        <div key={order.id} className="p-2 border border-slate-100 dark:border-slate-900 rounded-lg bg-white dark:bg-slate-950 flex justify-between items-center text-[10px] font-medium">
                          <div className="space-y-0.5">
                            <div className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1">
                              <span>INV-{order.id.split('-')[1] || order.id}</span>
                              <Badge variant="success" className="text-[7px] py-0 px-1 font-bold">PAID</Badge>
                            </div>
                            <div className="text-slate-400 font-mono text-[9px]">{order.date}</div>
                          </div>
                          <div className="text-right">
                            <span className="font-black text-slate-900 dark:text-white text-[11px]">₹{order.total.toLocaleString('en-IN')}</span>
                            <div className="text-emerald-500 font-mono text-[8px] mt-0.5 flex items-center gap-0.5 justify-end">
                              <ArrowDownLeft className="w-2.5 h-2.5" /> Auto-reconciled
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card variant="glass" className="h-[450px] flex items-center justify-center text-center p-6">
              <div className="space-y-2">
                <ClipboardList className="w-8 h-8 text-slate-350 mx-auto" />
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">No Profile Selected</h4>
                <p className="text-[10px] text-slate-400 max-w-[200px]">
                  Select an account directory ledger entry to load their customer profile dossier and transaction histories.
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* MODAL 1: ADD / EDIT CLIENT */}
      {isAddEditOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xs font-black uppercase tracking-wider">
                  {editingCustomer ? 'Modify Client Dossier' : 'Register Corporate Client Account'}
                </CardTitle>
                <CardDescription className="text-[10px]">
                  Provide corporate identification details for continuous ledger tracking
                </CardDescription>
              </div>
              <button onClick={() => setIsAddEditOpen(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </CardHeader>

            <form onSubmit={handleFormSubmit}>
              <CardContent className="p-5 space-y-4 max-h-[400px] overflow-y-auto">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Customer Name</label>
                    <input
                      type="text"
                      required
                      value={customerForm.name}
                      onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                      placeholder="e.g. Sai Enterprises Pune"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Customer Group</label>
                    <select
                      value={customerForm.group}
                      onChange={(e) => setCustomerForm({ ...customerForm, group: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                    >
                      <option value="Retail">Retail</option>
                      <option value="Wholesale">Wholesale</option>
                      <option value="Distributor">Distributor</option>
                      <option value="Enterprise">Enterprise</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Mobile Connection</label>
                    <input
                      type="text"
                      required
                      value={customerForm.phone}
                      onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                      placeholder="e.g. +91 98220 XXXXX"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Corporate Email</label>
                    <input
                      type="email"
                      value={customerForm.email}
                      onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                      placeholder="e.g. billing@partner.co.in"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-blue-500" /> GSTIN Registration (15 Characters)
                  </label>
                  <input
                    type="text"
                    value={customerForm.gstin}
                    onChange={(e) => setCustomerForm({ ...customerForm, gstin: e.target.value.toUpperCase() })}
                    placeholder="e.g. 27AAAAA1111A1Z1"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">GIDC Billing Address</label>
                  <input
                    type="text"
                    value={customerForm.address}
                    onChange={(e) => setCustomerForm({ ...customerForm, address: e.target.value })}
                    placeholder="Plot 120, MIDC Area"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">City</label>
                    <input
                      type="text"
                      value={customerForm.city}
                      onChange={(e) => setCustomerForm({ ...customerForm, city: e.target.value })}
                      placeholder="Pune"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">State</label>
                    <input
                      type="text"
                      value={customerForm.state}
                      onChange={(e) => setCustomerForm({ ...customerForm, state: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Pincode</label>
                    <input
                      type="text"
                      value={customerForm.pincode}
                      onChange={(e) => setCustomerForm({ ...customerForm, pincode: e.target.value })}
                      placeholder="411018"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Credit limit Gated (₹)</label>
                    <input
                      type="number"
                      value={customerForm.creditLimit}
                      onChange={(e) => setCustomerForm({ ...customerForm, creditLimit: Number(e.target.value) })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Initial Balance (₹)</label>
                    <input
                      type="number"
                      value={customerForm.outstandingBalance}
                      onChange={(e) => setCustomerForm({ ...customerForm, outstandingBalance: Number(e.target.value) })}
                      disabled={!!editingCustomer}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Corporate Ledger Notes</label>
                  <textarea
                    value={customerForm.notes}
                    onChange={(e) => setCustomerForm({ ...customerForm, notes: e.target.value })}
                    rows={2}
                    placeholder="Enter compliance rules, GSTR locking cycle, or preferred warehouses..."
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>
              </CardContent>

              <div className="p-4 border-t border-slate-100 dark:border-slate-900 flex justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/30">
                <Button variant="outline" size="xs" type="button" onClick={() => setIsAddEditOpen(false)}>Cancel</Button>
                <Button size="xs" type="submit">Compile Changes</Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* MODAL 2: MERGE DUPLICATES UTILITY */}
      {isMergeOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                  <Merge className="w-4 h-4 text-blue-600" />
                  <span>Consolidate Duplicate Clients</span>
                </CardTitle>
                <CardDescription className="text-[10px]">
                  Consolidate outstanding ledger entries and loyalty points of duplicate customer accounts.
                </CardDescription>
              </div>
              <button onClick={() => setIsMergeOpen(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </CardHeader>

            <form onSubmit={handleMergeSubmit}>
              <CardContent className="p-5 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Source Customer (To Remove)</label>
                  <select
                    value={mergeSourceId}
                    onChange={(e) => setMergeSourceId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                  >
                    <option value="">Select source account...</option>
                    {allCustomers.filter(c => c.status !== 'Archived').map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.id})</option>
                    ))}
                  </select>
                  <p className="text-[9px] text-slate-400">
                    ⚠️ The source account will be archived and its outstanding balance consolidated into the target account.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Target Customer (To Keep)</label>
                  <select
                    value={mergeTargetId}
                    onChange={(e) => setMergeTargetId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                  >
                    <option value="">Select target account...</option>
                    {allCustomers.filter(c => c.id !== mergeSourceId && c.status !== 'Archived').map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.id})</option>
                    ))}
                  </select>
                </div>
              </CardContent>

              <div className="p-4 border-t border-slate-100 dark:border-slate-900 flex justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/30">
                <Button variant="outline" size="xs" type="button" onClick={() => setIsMergeOpen(false)}>Cancel</Button>
                <Button size="xs" className="bg-blue-600 hover:bg-blue-700" type="submit">Execute Merge</Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* MODAL 3: IMPORT CRM bulk spreadsheet */}
      {isImportOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xs font-black uppercase tracking-wider">
                  Spreadsheet Bulk Import
                </CardTitle>
                <CardDescription className="text-[10px]">
                  Import customer sheets with GSTR validation logs
                </CardDescription>
              </div>
              <button onClick={() => setIsImportOpen(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </CardHeader>

            <CardContent className="p-5 space-y-4 text-center">
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-8 cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-all flex flex-col items-center gap-3">
                <FileSpreadsheet className="w-8 h-8 text-blue-500" />
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">Drag & Drop Customer Sheet</span>
                  <p className="text-[9px] text-slate-400">CSV, Excel, or GIDC templates supported up to 10MB</p>
                </div>
              </div>

              <div className="text-left bg-slate-50 dark:bg-slate-900/60 p-3 rounded-lg border border-slate-150 dark:border-slate-900">
                <span className="text-[9px] font-black uppercase text-slate-400 block">Required CSV Columns</span>
                <p className="text-[9px] text-slate-500 font-mono mt-1">
                  name, phone, email, gstin, address, city, state, group, credit_limit
                </p>
              </div>

              <Button className="w-full" onClick={handleMockImport}>
                Parse Demo Template Sheet
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
