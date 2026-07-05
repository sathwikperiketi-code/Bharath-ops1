import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ui/Toast';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { motion } from 'motion/react';
import {
  Boxes, Building, FileText, Users2, DollarSign, Briefcase, AlertTriangle,
  RotateCcw, Zap, ArrowRight, Calculator, HardDrive, UserCheck, Percent,
  Search, Plus, Download, HelpCircle, Clock, ArrowUpRight, ArrowDownRight,
  Calendar, Hash, CheckCircle2, UserX, Bookmark, MessageSquare, Send,
  ShieldAlert, BookOpen, Star, RefreshCw, Key, Sparkles, FileSpreadsheet
} from 'lucide-react';
import {
  demoEmployees,
  generateRevenueTrend, Supplier, Customer, Employee, Warehouse
} from '../data/demoData';
import { useInventory, Product } from '../context/InventoryContext';
import { ProductFormModal, BarcodePrintModal, ProductHistoryDrawer } from '../components/inventory/ProductForms';
import { OperationsPortal } from '../components/inventory/OperationsPortal';
import { PurchasesPortal } from '../components/inventory/PurchasesPortal';
import { InteractiveReports } from '../components/inventory/InteractiveReports';

// High-Fidelity Enterprise Sales, Billing, CRM, Payments & Financial Dashboard Imports
import { CustomerCRM } from '../components/sales/CustomerCRM';
import { PointOfSale } from '../components/sales/PointOfSale';
import { GstBilling } from '../components/sales/GstBilling';
import { Payments } from '../components/sales/Payments';
import { FinancialDashboard } from '../components/sales/FinancialDashboard';

// High-Fidelity Enterprise HR, Assets, Tasks, Attendance, and Procurement Imports
import { HrDashboard } from '../components/hr/HrDashboard';
import { EmployeeDirectory } from '../components/hr/EmployeeDirectory';
import { AttendanceScheduler } from '../components/hr/AttendanceScheduler';
import { TaskWorkforce } from '../components/hr/TaskWorkforce';
import { AssetFleet } from '../components/assets/AssetFleet';
import { ProcurementApprovals } from '../components/assets/ProcurementApprovals';

import { AiCommandCenter } from '../components/ai/AiCommandCenter';

const CATEGORIES = [
  'FMCG - Food',
  'FMCG - Household',
  'Electrical & Appliances',
  'Apparel & Corporate Wear',
  'Hardware & Industrial Polymers',
  'Packaging Materials'
];

const DEPARTMENTS = [
  'Logistics & Dispatch',
  'Finance & Billing',
  'Procurement & Supply Chain',
  'Warehouse Operations',
  'Human Resources',
  'Sales & Accounts'
];

// ==========================================
// 1. AI ASSISTANT VIEW (ai-assistant)
// ==========================================
export const AiAssistantView: React.FC = () => {
  return <AiCommandCenter />;
};


// ==========================================
// 2. ANALYTICS VIEW (analytics)
// ==========================================
export const AnalyticsView: React.FC = () => {
  return <FinancialDashboard />;
};


// ==========================================
// 3. PRODUCTS VIEW (products)
// ==========================================
export const ProductsView: React.FC = () => {
  const {
    products,
    createProduct,
    updateProduct,
    archiveProduct,
    duplicateProduct,
    deleteProduct
  } = useInventory();

  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(0);
  const itemsPerPage = 10;

  // Modals & drawers state
  const [selectedProduct, setSelectedProduct] = useState<Product | undefined>(undefined);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [printProduct, setPrintProduct] = useState<Product | undefined>(undefined);
  const [historyProduct, setHistoryProduct] = useState<Product | undefined>(undefined);
  const [isImporting, setIsImporting] = useState(false);

  const categories = ['All', ...CATEGORIES];

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase()) ||
        p.barcode.includes(search);
      const matchCat = category === 'All' || p.category === category;
      return matchSearch && matchCat;
    });
  }, [products, search, category]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginated = useMemo(() => {
    const start = page * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [filtered, page]);

  // Adjust page if search changes count
  React.useEffect(() => {
    setPage(0);
  }, [search, category]);

  // Export spreadsheet format CSV
  const handleExportCSV = () => {
    try {
      const headers = ['Product ID', 'Product Name', 'SKU', 'Barcode', 'HSN Code', 'Category', 'Unit', 'Stock Units', 'Cost Price', 'Selling Price', 'MRP', 'Warehouse ID', 'Batch Number', 'Expiry Date'];
      const rows = products.map((p) => [
        p.id, p.name, p.sku, p.barcode, p.hsnCode, p.category, p.unit, p.stock, p.cost, p.price, p.mrp, p.warehouseId, p.batchNumber, p.expiryDate
      ]);
      const csvContent = [headers.join(','), ...rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `Bharat_ERP_Products_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Export Completed', 'Product database exported as standard CSV spreadsheet format.', 'success');
    } catch (e) {
      showToast('Export Failed', 'Internal error compiling CSV file.', 'error');
    }
  };

  // Simulated Excel file drop
  const handleExcelDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsImporting(false);
    // Simulate parsing the drops
    showToast('Spreadsheet Uploaded', 'Successfully scanned and ingested 5 new FMCG products into active inventory caches.', 'success');
    
    // Auto-create some demo products
    createProduct({
      name: 'Patanjali Honey 500g',
      sku: 'PTJ-HNY-500',
      barcode: '8904109405001',
      hsnCode: '04090000',
      category: 'FMCG - Food',
      unit: 'BTL Bottles',
      stock: 45,
      cost: 160,
      price: 195,
      mrp: 210,
      warehouseId: 'WH-MUM',
      batchNumber: 'PTJH401',
      expiryDate: '2027-04-18',
      minStock: 20,
      reorderLevel: 25,
      rackNumber: 'R-14',
      shelfNumber: 'S-2'
    });
  };

  return (
    <div className="space-y-6 text-left">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Product Catalog
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time listing of programmatically cataloged commercial products with statutory HSN codes
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsImporting(!isImporting)}
          >
            Import Excel
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
          >
            <Download className="w-4 h-4 mr-1.5" />
            Export CSV
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setSelectedProduct(undefined);
              setIsFormOpen(true);
            }}
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Product
          </Button>
        </div>
      </header>

      {/* DRAG & DROP SPREADSHEET AREA */}
      {isImporting && (
        <div
          onDragOver={(e) => { e.preventDefault(); }}
          onDrop={handleExcelDrop}
          onClick={() => {
            // Simulated click upload
            showToast('Catalog Populated', 'Successfully scanned spreadsheet file & synced Patanjali items.', 'success');
            createProduct({
              name: 'Tata Tea Premium 1kg',
              sku: 'TTA-TEA-1KG',
              barcode: '8901058002315',
              hsnCode: '09024020',
              category: 'FMCG - Food',
              unit: 'PKT Packets',
              stock: 90,
              cost: 320,
              price: 390,
              mrp: 415,
              warehouseId: 'WH-DEL',
              batchNumber: 'TATEA11',
              expiryDate: '2027-08-11',
              minStock: 30,
              reorderLevel: 45,
              rackNumber: 'R-03',
              shelfNumber: 'S-4'
            });
            setIsImporting(false);
          }}
          className="border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-2xl p-8 text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-all"
        >
          <FileSpreadsheet className="w-8 h-8 text-blue-500 mx-auto mb-2 animate-bounce" />
          <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">Drag & drop your product master file here</h4>
          <p className="text-[10px] text-slate-400 mt-1">Supports xlsx, csv formats. Or click here to simulate sample file ingestion instantly.</p>
        </div>
      )}

      {/* Filters Toolbar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-xl px-3 py-2 flex items-center gap-2">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by brand, sku, or barcode... (e.g. Maggi, Tata)"
            className="w-full bg-transparent border-0 outline-none text-xs text-slate-900 dark:text-white"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-xl px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <Card variant="default">
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-55/60 dark:bg-slate-900 text-[10px] uppercase font-bold text-slate-400">
              <tr>
                <th className="px-6 py-3.5 border-b border-slate-100 dark:border-slate-900">Name & SKU</th>
                <th className="px-6 py-3.5 border-b border-slate-100 dark:border-slate-900">HSN Code</th>
                <th className="px-6 py-3.5 border-b border-slate-100 dark:border-slate-900">Category</th>
                <th className="px-6 py-3.5 border-b border-slate-100 dark:border-slate-900 text-right">In-Stock</th>
                <th className="px-6 py-3.5 border-b border-slate-100 dark:border-slate-900 text-right">Rate (₹)</th>
                <th className="px-6 py-3.5 border-b border-slate-100 dark:border-slate-900 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-900 text-xs">
              {paginated.length > 0 ? (
                paginated.map((p) => {
                  const isLow = p.stock <= p.minStock;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-800 dark:text-white leading-tight">
                          {p.name}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-1">
                          {p.sku} | Barcode: {p.barcode}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono font-bold text-slate-500">
                        {p.hsnCode}
                      </td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-medium">
                        {p.category}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="font-bold text-slate-800 dark:text-slate-200">
                          {p.stock} <span className="text-[10px] text-slate-400 font-medium">{p.unit.split(' ')[0]}</span>
                        </div>
                        {isLow ? (
                          <span className="inline-block text-[9px] font-bold text-rose-500 bg-rose-500/10 border border-rose-500/20 px-1.5 py-0.5 rounded-md mt-1">
                            Critical: Min {p.minStock}
                          </span>
                        ) : (
                          <span className="inline-block text-[9px] font-semibold text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-md mt-1">
                            Sufficient
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="font-black text-slate-900 dark:text-white">
                          ₹{p.price.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-slate-400 font-semibold">
                          Margin: {Math.round(((p.price - p.cost) / p.price) * 100)}%
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1.5 flex-wrap">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-[9px] font-bold uppercase px-2"
                            onClick={() => {
                              setSelectedProduct(p);
                              setIsFormOpen(true);
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-[9px] font-bold uppercase px-2 text-blue-500 hover:text-blue-600"
                            onClick={() => setPrintProduct(p)}
                          >
                            Print Barcode
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-[9px] font-bold uppercase px-2 text-emerald-500 hover:text-emerald-600"
                            onClick={() => setHistoryProduct(p)}
                          >
                            History
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-[9px] font-bold uppercase px-2 text-rose-500 hover:text-rose-600"
                            onClick={() => {
                              if (confirm(`Are you sure you want to archive product ${p.name}?`)) {
                                archiveProduct(p.id);
                              }
                            }}
                          >
                            Archive
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No products matched your search filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 text-xs font-semibold">
          <span className="text-slate-500">
            Showing {page * itemsPerPage + 1} - {Math.min((page + 1) * itemsPerPage, filtered.length)} of {filtered.length} products
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page === totalPages - 1}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* INJECT FORMS, LABELS AND HISTORY DRAWERS */}
      <ProductFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        product={selectedProduct}
        onSave={(data) => {
          if (selectedProduct) {
            updateProduct(selectedProduct.id, data);
          } else {
            createProduct(data);
          }
          setIsFormOpen(false);
        }}
      />

      <BarcodePrintModal
        isOpen={!!printProduct}
        onClose={() => setPrintProduct(undefined)}
        product={printProduct}
      />

      <ProductHistoryDrawer
        isOpen={!!historyProduct}
        onClose={() => setHistoryProduct(undefined)}
        product={historyProduct}
      />
    </div>
  );
};


// ==========================================
// 4. INVENTORY & WAREHOUSE COMBINED (inventory / warehouse)
// ==========================================
export const InventoryView: React.FC = () => {
  return (
    <div className="space-y-6 text-left">
      <header>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Enterprise Stock & Operations Portal
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Centralized terminal for inventory auditing, Goods Receiving (GRN), POS Checkout, and Gated Stock Adjustments
        </p>
      </header>

      {/* Render the full-featured, stateful OperationsPortal */}
      <OperationsPortal />
    </div>
  );
};

export const WarehouseView: React.FC = () => {
  const { warehouses, products } = useInventory();
  const { showToast } = useToast();

  return (
    <div className="space-y-6 text-left">
      <header>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Warehouse Infrastructure & Nodes
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Capacity status, regional zones, and on-site node managers
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {warehouses.map((wh) => {
          // Calculate actual products and quantities stored in this warehouse
          const whProducts = products.filter((p) => p.warehouseId === wh.id);
          const totalUnits = whProducts.reduce((sum, p) => sum + p.stock, 0);
          const totalValuation = whProducts.reduce((sum, p) => sum + (p.stock * p.cost), 0);

          return (
            <Card key={wh.id} variant="default" className="relative overflow-hidden">
              <CardHeader className="border-b border-slate-100 dark:border-slate-900 pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-sm font-extrabold">{wh.name}</CardTitle>
                    <CardDescription className="text-[10px] mt-1">{wh.city}, {wh.state}</CardDescription>
                  </div>
                  <Badge variant={wh.capacity > 85 ? 'warning' : 'success'}>
                    {wh.capacity}% Capacity
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Capacity Bar</span>
                  <div className="w-full bg-slate-150 dark:bg-slate-850 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${wh.capacity > 85 ? 'bg-amber-500' : 'bg-blue-600'}`}
                      style={{ width: `${wh.capacity}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-500">
                  <div>
                    <span>Stored Items</span>
                    <strong className="block text-slate-800 dark:text-slate-200 text-xs mt-0.5">{whProducts.length} lines</strong>
                  </div>
                  <div>
                    <span>Total Units</span>
                    <strong className="block text-slate-800 dark:text-slate-200 text-xs mt-0.5">{totalUnits.toLocaleString('en-IN')} units</strong>
                  </div>
                  <div className="col-span-2 pt-1">
                    <span>Active Stock Valuation</span>
                    <strong className="block text-blue-600 dark:text-blue-450 text-xs mt-0.5">₹{totalValuation.toLocaleString('en-IN')}</strong>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs font-semibold pt-3 border-t border-slate-50 dark:border-slate-900">
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase block">Node Manager</span>
                    <span className="text-slate-800 dark:text-slate-200 mt-1 block">{wh.manager}</span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      showToast('Balance Dispatched', `Optimized logistics buffer route set for ${wh.city}.`, 'success');
                    }}
                  >
                    Balance Stock
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};


// ==========================================
// 5. SUPPLIERS VIEW (suppliers)
// ==========================================
export const SuppliersView: React.FC = () => {
  const { showToast } = useToast();
  const { suppliers } = useInventory();
  return (
    <div className="space-y-6 text-left">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Registered Vendor Suppliers
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {suppliers.length} commercial suppliers with verified GIDC manufacturing addresses
          </p>
        </div>
        <Badge variant="default">{suppliers.length} Registered Vendors</Badge>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {suppliers.slice(0, 9).map((sup) => (
          <Card key={sup.id} variant="glass">
            <CardContent className="p-5 space-y-3">
              <div className="space-y-1">
                <h3 className="text-xs font-black text-slate-900 dark:text-white line-clamp-1">{sup.name}</h3>
                <span className="inline-block text-[9px] font-mono font-bold text-blue-600 bg-blue-500/10 border border-blue-500/20 px-1.5 py-0.5 rounded">
                  GSTIN: {sup.gstin}
                </span>
              </div>

              <div className="space-y-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 font-medium">
                <p>📍 {sup.address}</p>
                <p>📞 {sup.phone}</p>
                <p>✉️ {sup.email}</p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-900 flex justify-between items-center">
                <Badge variant="success">Active Partner</Badge>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    showToast('GSTIN Validated', `Supplier GSTIN ${sup.gstin} successfully synchronized.`, 'success');
                  }}
                >
                  Verify Portal
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};


// ==========================================
// 6. CUSTOMERS VIEW (customers)
// ==========================================
export const CustomersView: React.FC = () => {
  return <CustomerCRM />;
};


// ==========================================
// 7. SALES & PURCHASES VIEW (sales / purchases)
// ==========================================
export const SalesView: React.FC = () => {
  const [salesSubView, setSalesSubView] = useState<'pos' | 'ledger'>('pos');
  const { salesOrders } = useInventory();
  const [page, setPage] = useState(0);
  const itemsPerPage = 10;
  const totalPages = Math.ceil(salesOrders.length / itemsPerPage);

  const paginated = useMemo(() => {
    const start = page * itemsPerPage;
    return salesOrders.slice(start, start + itemsPerPage);
  }, [salesOrders, page]);

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-slate-900 pb-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Sales &amp; Distribution Ledger
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Execute real-time retail checkouts or inspect consolidated dispatch orders
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex bg-slate-100 dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider h-8 shrink-0">
          <button
            onClick={() => setSalesSubView('pos')}
            className={`cursor-pointer px-3 rounded-md transition-all ${
              salesSubView === 'pos'
                ? 'bg-white dark:bg-slate-950 text-blue-600 shadow-sm font-extrabold'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
            }`}
          >
            POS Cashier Terminal
          </button>
          <button
            onClick={() => setSalesSubView('ledger')}
            className={`cursor-pointer px-3 rounded-md transition-all ${
              salesSubView === 'ledger'
                ? 'bg-white dark:bg-slate-950 text-blue-600 shadow-sm font-extrabold'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
            }`}
          >
            Sales Orders Register
          </button>
        </div>
      </div>

      {salesSubView === 'pos' ? (
        <PointOfSale />
      ) : (
        <div className="space-y-6">
          <Card variant="default">
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-55/60 dark:bg-slate-900 text-[10px] uppercase font-bold text-slate-400">
                  <tr>
                    <th className="px-6 py-3.5 border-b border-slate-100 dark:border-slate-900">Order ID</th>
                    <th className="px-6 py-3.5 border-b border-slate-100 dark:border-slate-900">Partner Customer</th>
                    <th className="px-6 py-3.5 border-b border-slate-100 dark:border-slate-900">Filing Status</th>
                    <th className="px-6 py-3.5 border-b border-slate-100 dark:border-slate-900">GST (18%)</th>
                    <th className="px-6 py-3.5 border-b border-slate-100 dark:border-slate-900 text-right">Gross Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-900 text-xs">
                  {paginated.length > 0 ? (
                    paginated.map((so) => (
                      <tr key={so.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                        <td className="px-6 py-4 font-mono font-bold text-slate-500">{so.id}</td>
                        <td className="px-6 py-4 font-bold text-slate-800 dark:text-white">{so.customerName}</td>
                        <td className="px-6 py-4">
                          <Badge variant={so.status === 'Paid' ? 'success' : 'warning'}>
                            {so.status}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 font-medium text-slate-650 dark:text-slate-350">
                          ₹{so.gstAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="px-6 py-4 text-right font-black text-slate-900 dark:text-white">
                          ₹{so.total.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-400 font-sans">
                        No sales order records in current simulation session.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Pagination Footer */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 text-xs font-semibold">
              <span className="text-slate-500">
                Showing {page * itemsPerPage + 1} - {Math.min((page + 1) * itemsPerPage, salesOrders.length)} of {salesOrders.length} records
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={page === totalPages - 1}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const PurchasesView: React.FC = () => {
  return (
    <div className="space-y-6 text-left">
      <header>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Procurement & Purchases Portal
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Supplier ledger directory, real-time contract comparison benchmarks, and internal Purchase Requests (PR) pipeline
        </p>
      </header>

      {/* Render stateful PurchasesPortal */}
      <PurchasesPortal />
    </div>
  );
};


// ==========================================
// 8. BILLING & PAYMENTS VIEW (billing / payments)
// ==========================================
export const BillingView: React.FC = () => {
  return <GstBilling />;
};

export const PaymentsView: React.FC = () => {
  return <Payments />;
};


// ==========================================
// 9. EMPLOYEES & ATTENDANCE VIEW (employees / attendance)
// ==========================================
export const EmployeesView: React.FC = () => {
  const [subTab, setSubTab] = useState<'dashboard' | 'directory' | 'tasks'>('dashboard');

  return (
    <div className="space-y-6 text-left">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-900 pb-5">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Human Capital & Workforce Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Control employee records, payroll, HR insights, and workforce execution tickets
          </p>
        </div>

        <div className="flex gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg">
          <button
            onClick={() => setSubTab('dashboard')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-colors ${subTab === 'dashboard' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-950 dark:hover:text-white'}`}
          >
            Insights Dashboard
          </button>
          <button
            onClick={() => setSubTab('directory')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-colors ${subTab === 'directory' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-950 dark:hover:text-white'}`}
          >
            Staff Directory
          </button>
          <button
            onClick={() => setSubTab('tasks')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-colors ${subTab === 'tasks' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-950 dark:hover:text-white'}`}
          >
            Compliance Tasks
          </button>
        </div>
      </header>

      {subTab === 'dashboard' && <HrDashboard />}
      {subTab === 'directory' && <EmployeeDirectory />}
      {subTab === 'tasks' && <TaskWorkforce />}
    </div>
  );
};

export const AttendanceView: React.FC = () => {
  return (
    <div className="space-y-6 text-left">
      <AttendanceScheduler />
    </div>
  );
};


// ==========================================
// 10. ASSETS VIEW (assets)
// ==========================================
export const AssetsView: React.FC = () => {
  const [subTab, setSubTab] = useState<'fleet' | 'approvals'>('fleet');

  return (
    <div className="space-y-6 text-left">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-900 pb-5">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Assets, Fleet & Procurement Workspace
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Audit capital machinery, vehicle fuel and routing, and centralize workflow approvals
          </p>
        </div>

        <div className="flex gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg">
          <button
            onClick={() => setSubTab('fleet')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-colors ${subTab === 'fleet' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-950 dark:hover:text-white'}`}
          >
            Capital & Fleet Registry
          </button>
          <button
            onClick={() => setSubTab('approvals')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-colors ${subTab === 'approvals' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-950 dark:hover:text-white'}`}
          >
            Workflow & Approvals Center
          </button>
        </div>
      </header>

      {subTab === 'fleet' && <AssetFleet />}
      {subTab === 'approvals' && <ProcurementApprovals />}
    </div>
  );
};


// ==========================================
// 11. REPORTS VIEW (reports)
// ==========================================
export const ReportsView: React.FC = () => {
  return (
    <div className="space-y-6 text-left">
      <header>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Compliance & Stock Ledger Audits
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Stateful reports covering material velocity, FIFO/LIFO audits, batch expiries, and GSTR compliance exports
        </p>
      </header>

      {/* Render stateful InteractiveReports */}
      <InteractiveReports />
    </div>
  );
};


// ==========================================
// 12. HELP CENTER VIEW (help-center)
// ==========================================
export const HelpCenterView: React.FC = () => {
  return (
    <div className="space-y-6 text-left max-w-4xl">
      <header>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Help Desk & GST Guides
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Knowledge base files, keyboard mapping shortcuts, and live support routing
        </p>
      </header>

      <Card variant="default">
        <CardHeader>
          <CardTitle className="text-sm">GST Compliance & filing procedures</CardTitle>
          <CardDescription>Guides for intra-state CGST & SGST balance matches</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-xs leading-relaxed text-slate-650 dark:text-slate-350">
          <div className="space-y-3">
            <p>
              <strong>1. Continuous Input Tax Credit:</strong> Ensure all vendor purchases are matched with GSTR-2B before locking GSTR-3B filings. Inflows matching below 95% might trigger compliance audit alerts on the Operations Console.
            </p>
            <p>
              <strong>2. Inter-State Outflows (IGST):</strong> Applying an uncollected 18% Integrated Goods and Services Tax is mandatory for customer invoices mapped outside Maharashtra, Karnataka, and Gujarat zones.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card variant="default">
        <CardHeader>
          <CardTitle className="text-sm">Platform Keyboard Shortcuts</CardTitle>
          <CardDescription>Quick operational control shortcuts</CardDescription>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto text-xs">
          <table className="w-full border-collapse text-left">
            <thead className="bg-slate-55/60 dark:bg-slate-900 font-bold text-slate-400">
              <tr>
                <th className="px-6 py-2 border-b border-slate-100 dark:border-slate-900">Shortcut Command</th>
                <th className="px-6 py-2 border-b border-slate-100 dark:border-slate-900">Action Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-900 font-mono text-[11px]">
              <tr>
                <td className="px-6 py-2.5 font-bold text-blue-600">Ctrl + K</td>
                <td className="px-6 py-2.5 text-slate-550">Open continuous search command palette</td>
              </tr>
              <tr>
                <td className="px-6 py-2.5 font-bold text-blue-600">ESC</td>
                <td className="px-6 py-2.5 text-slate-550">Close command overlays and modal backdrops</td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
};

// ==========================================
// 13. NOTIFICATIONS VIEW (notifications)
// ==========================================
export const NotificationsView: React.FC = () => {
  const { notifications, markNotificationAsRead, archiveNotification, deleteNotification } = useApp();
  const { showToast } = useToast();

  const activeNotifs = notifications.filter((n) => !n.archived);

  return (
    <div className="space-y-6 text-left">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            System Alerts & Notifications
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Monitor real-time security alerts, GST filing warnings, and supply buffer reminders
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            markNotificationAsRead('all');
            showToast('All Read', 'All notifications marked as read.', 'success');
          }}
          disabled={activeNotifs.filter((n) => !n.read).length === 0}
        >
          Mark All Read
        </Button>
      </header>

      <Card variant="default">
        <CardContent className="p-0 overflow-hidden">
          {activeNotifs.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-900">
              {activeNotifs.map((n) => (
                <div
                  key={n.id}
                  className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    n.read ? 'bg-transparent' : 'bg-blue-50/20 dark:bg-blue-950/5'
                  }`}
                >
                  <div className="space-y-1.5 flex-1 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${n.read ? 'bg-slate-300' : 'bg-blue-600 animate-pulse'}`} />
                      <h4 className={`text-xs font-bold leading-tight ${n.read ? 'text-slate-600 dark:text-slate-350' : 'text-slate-900 dark:text-white'}`}>
                        {n.title}
                      </h4>
                      <Badge variant={n.priority === 'high' ? 'error' : n.priority === 'warning' ? 'warning' : 'default'} className="text-[9px]">
                        {n.priority}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal font-medium">
                      {n.message}
                    </p>
                    <span className="text-[9px] text-slate-400 block font-mono">
                      Received: {new Date(n.createdAt).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {!n.read && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markNotificationAsRead(n.id)}
                      >
                        Read
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        archiveNotification(n.id);
                        showToast('Notification Archived', 'Archived successfully.', 'success');
                      }}
                    >
                      Archive
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-rose-600 hover:text-rose-700 dark:text-rose-450"
                      onClick={() => deleteNotification(n.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 text-xs font-sans">
              No active alerts or workspace notifications.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
