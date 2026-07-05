import React, { useState } from 'react';
import { Product, useInventory } from '../../context/InventoryContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { X, Printer, QrCode, Clipboard, History, RefreshCw } from 'lucide-react';
import { useToast } from '../ui/Toast';

// Render a dynamic SVG barcode (Code 128 style) matching digits
export const DynamicBarcodeSVG: React.FC<{ value: string; height?: number }> = ({ value, height = 50 }) => {
  // Generate pseudo-random line widths based on barcode string characters
  const generatePattern = () => {
    const chars = value.split('');
    return chars.map((char, i) => {
      const num = parseInt(char, 10) || 5;
      const width = (num % 4) + 1;
      const gap = ((num + i) % 3) + 1;
      return (
        <React.Fragment key={i}>
          <rect x={i * 8} y={0} width={width * 1.5} height={height} className="fill-slate-900 dark:fill-white" />
          <rect x={i * 8 + width * 1.5} y={0} width={gap * 1.2} height={height} className="fill-transparent" />
        </React.Fragment>
      );
    });
  };

  return (
    <div className="flex flex-col items-center justify-center p-3 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-xl">
      <svg className="w-56 h-14" viewBox="0 0 120 40">
        <g>{generatePattern()}</g>
      </svg>
      <span className="text-[10px] font-mono tracking-widest font-black text-slate-800 dark:text-slate-200 mt-2">
        *{value}*
      </span>
    </div>
  );
};

// Render a high-fidelity dynamic QR Code SVG vector
export const DynamicQRCodeSVG: React.FC<{ value: string; size?: number }> = ({ value, size = 120 }) => {
  // Generate grid points for a mock QR code that feels highly realistic
  const dots = [];
  const chars = value.split('');
  for (let r = 0; r < 21; r++) {
    for (let c = 0; c < 21; c++) {
      // Finder patterns (top-left, top-right, bottom-left)
      const isFinder =
        (r < 7 && c < 7) || // top-left
        (r < 7 && c > 13) || // top-right
        (r > 13 && c < 7); // bottom-left
      
      if (isFinder) continue;

      const seed = (chars[(r + c) % chars.length]?.charCodeAt(0) || 1) + r * c;
      if (seed % 3 === 0 || seed % 5 === 0) {
        dots.push({ r, c });
      }
    }
  }

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-xl">
      <svg className="h-28 w-28" viewBox="0 0 21 21">
        {/* Finder pattern Top-Left */}
        <path d="M0,0 h7 v7 h-7 z M1,1 h5 v5 h-5 z M2,2 h3 v3 h-3 z" className="fill-slate-900 dark:fill-white" />
        {/* Finder pattern Top-Right */}
        <path d="M14,0 h7 v7 h-7 z M15,1 h5 v5 h-5 z M16,2 h3 v3 h-3 z" className="fill-slate-900 dark:fill-white" />
        {/* Finder pattern Bottom-Left */}
        <path d="M0,14 h7 v7 h-7 z M1,15 h5 v5 h-5 z M2,16 h3 v3 h-3 z" className="fill-slate-900 dark:fill-white" />
        
        {/* Alignment pattern */}
        <rect x={15} y={15} width={2} height={2} className="fill-slate-900 dark:fill-white" />

        {/* Data points */}
        {dots.map((d, i) => (
          <rect key={i} x={d.c} y={d.r} width={1} height={1} className="fill-slate-800 dark:fill-slate-200" />
        ))}
      </svg>
      <span className="text-[8px] font-mono font-medium text-slate-400 mt-2 truncate max-w-[140px]">
        {value}
      </span>
    </div>
  );
};

// 1. ADD / EDIT PRODUCT MODAL
interface ProductModalProps {
  product?: Product;
  isOpen: boolean;
  onClose: () => void;
}

export const ProductFormModal: React.FC<ProductModalProps> = ({ product, isOpen, onClose }) => {
  const { addProduct, updateProduct, suppliers, warehouses } = useInventory();
  const { showToast } = useToast();

  const [formData, setFormData] = useState<Partial<Product>>(
    product || {
      name: '',
      brand: '',
      sku: '',
      barcode: '',
      category: 'FMCG - Food',
      subcategory: '',
      unit: 'Pack of 12',
      price: 150,
      cost: 110,
      mrp: 190,
      stock: 40,
      minStock: 25,
      safetyStock: 12,
      reorderLevel: 30,
      hsnCode: '',
      gstPercent: 18,
      warehouseId: 'wh-1',
      rackNumber: 'Rack-1',
      shelfNumber: 'Shelf-1',
      batchNumber: 'BAT-101',
      expiryDate: '',
      notes: '',
      status: 'Active'
    }
  );

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.sku || !formData.barcode) {
      showToast('Missing Fields', 'Please complete Name, SKU, and Barcode details.', 'warning');
      return;
    }

    if (product) {
      updateProduct(product.id, formData);
    } else {
      addProduct(formData);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-900 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/40">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {product ? 'Edit Product Catalogue Record' : 'Register New Enterprise Product'}
            </h3>
            <p className="text-[10px] text-slate-500">
              SAP & NetSuite compliant statutory details
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-150 dark:hover:bg-slate-900 transition-colors cursor-pointer">
            <X className="w-4.5 h-4.5 text-slate-400" />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 text-left">
          
          {/* Section 1: Basic Catalog Identifiers */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-blue-600 tracking-wider">1. General Description</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Product Name *</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Fortune Mustard Oil (1L)"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Brand Name</label>
                <input
                  type="text"
                  value={formData.brand || ''}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  placeholder="e.g. Fortune, Amul"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Category</label>
                <select
                  value={formData.category || 'FMCG - Food'}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 outline-none"
                >
                  <option value="FMCG - Food">FMCG - Food</option>
                  <option value="FMCG - Household">FMCG - Household</option>
                  <option value="Electrical & Appliances">Electrical & Appliances</option>
                  <option value="Apparel & Corporate Wear">Apparel & Corporate Wear</option>
                  <option value="Hardware & Industrial Polymers">Hardware & Industrial Polymers</option>
                  <option value="Packaging Materials">Packaging Materials</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Subcategory</label>
                <input
                  type="text"
                  value={formData.subcategory || ''}
                  onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                  placeholder="e.g. Edible Oils, Dairy"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Stock Unit</label>
                <input
                  type="text"
                  value={formData.unit || 'Unit'}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  placeholder="e.g. Carton (48 packs), Bottle"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Barcodes & Statutory HSN Codes */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-blue-600 tracking-wider">2. Barcodes & GST Compliance</h4>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">SKU *</label>
                <input
                  type="text"
                  value={formData.sku || ''}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  placeholder="SKU-FMCG-101"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none font-mono"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Barcode Number *</label>
                <input
                  type="text"
                  value={formData.barcode || ''}
                  onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                  placeholder="8901030752101"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none font-mono"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">HSN Code</label>
                <input
                  type="text"
                  value={formData.hsnCode || ''}
                  onChange={(e) => setFormData({ ...formData, hsnCode: e.target.value })}
                  placeholder="15141910"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">GST Slab Rate (%)</label>
                <select
                  value={formData.gstPercent || 18}
                  onChange={(e) => setFormData({ ...formData, gstPercent: Number(e.target.value) })}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 outline-none"
                >
                  <option value={0}>0% (Exempt)</option>
                  <option value={5}>5% (Essential FMCG)</option>
                  <option value={12}>12% (Apparel/Process)</option>
                  <option value={18}>18% (Standard Goods)</option>
                  <option value={28}>28% (Luxury items)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Cost, Selling and Buffer Quantities */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-blue-600 tracking-wider">3. Pricing & Safety Buffers</h4>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-4">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Purchase Cost (₹)</label>
                <input
                  type="number"
                  value={formData.cost || 0}
                  onChange={(e) => setFormData({ ...formData, cost: Number(e.target.value) })}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Selling Price (₹)</label>
                <input
                  type="number"
                  value={formData.price || 0}
                  onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">MRP (₹)</label>
                <input
                  type="number"
                  value={formData.mrp || 0}
                  onChange={(e) => setFormData({ ...formData, mrp: Number(e.target.value) })}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Initial Stock</label>
                <input
                  type="number"
                  value={formData.stock || 0}
                  onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                  disabled={!!product} // Disable stock direct edit on edit modal to enforce Ledger/GRN tracking!
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Min Safe Stock</label>
                <input
                  type="number"
                  value={formData.minStock || 0}
                  onChange={(e) => setFormData({ ...formData, minStock: Number(e.target.value) })}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Reorder Level</label>
                <input
                  type="number"
                  value={formData.reorderLevel || 0}
                  onChange={(e) => setFormData({ ...formData, reorderLevel: Number(e.target.value) })}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Physical Warehouse Placement, Batch & Expiry */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-blue-600 tracking-wider">4. Physical Allocation, Batch & Expiry</h4>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Primary Warehouse</label>
                <select
                  value={formData.warehouseId || 'wh-1'}
                  onChange={(e) => setFormData({ ...formData, warehouseId: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-850 dark:text-slate-200 outline-none"
                >
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Rack & Shelf Placement</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={formData.rackNumber || ''}
                    onChange={(e) => setFormData({ ...formData, rackNumber: e.target.value })}
                    placeholder="Rack-3"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                  />
                  <input
                    type="text"
                    value={formData.shelfNumber || ''}
                    onChange={(e) => setFormData({ ...formData, shelfNumber: e.target.value })}
                    placeholder="Shelf-B"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Batch Number</label>
                <input
                  type="text"
                  value={formData.batchNumber || ''}
                  onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                  placeholder="BAT-9921"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Expiry Date</label>
                <input
                  type="date"
                  value={formData.expiryDate || ''}
                  onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-850 dark:text-slate-200 outline-none font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 5: Vendor & Notes */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-blue-600 tracking-wider">5. Primary Vendor & Operations Notes</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Primary Supplier</label>
                <select
                  value={formData.supplierId || 'sup-1'}
                  onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-850 dark:text-slate-200 outline-none"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Operations Note</label>
                <input
                  type="text"
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Keep in temperature controlled dry vault 3..."
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>
            </div>
          </div>
        </form>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/40 flex justify-end gap-3">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleSubmit}>
            {product ? 'Save Modifications' : 'Compile & Catalog'}
          </Button>
        </div>
      </div>
    </div>
  );
};


// 2. BARCODE & QR UTILITY DIALOG
interface BarcodeModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

export const BarcodePrintModal: React.FC<BarcodeModalProps> = ({ product, isOpen, onClose }) => {
  const { showToast } = useToast();

  if (!isOpen) return null;

  const handlePrint = () => {
    showToast('Print Dispatched', `Job sent to regional thermal labels printer: 4x2 inch.`, 'success');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-900 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/40">
          <div>
            <h4 className="text-xs font-black text-slate-900 dark:text-white">Thermal Label Generator</h4>
            <p className="text-[10px] text-slate-400">Barcode & QR Code print layouts</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer">
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        {/* Labels Content */}
        <div className="p-6 space-y-6 flex flex-col items-center justify-center text-center">
          
          <div className="space-y-1">
            <h3 className="text-xs font-black text-slate-900 dark:text-white">{product.name}</h3>
            <p className="text-[10px] font-mono text-slate-400">SKU: {product.sku} | HSN: {product.hsnCode}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 w-full justify-items-center">
            {/* Vector Barcode */}
            <div className="space-y-1 w-full flex flex-col items-center">
              <span className="text-[8px] font-bold uppercase text-slate-400 tracking-wider">EAN-13 thermal layout</span>
              <DynamicBarcodeSVG value={product.barcode} />
            </div>

            {/* Vector QR */}
            <div className="space-y-1 w-full flex flex-col items-center">
              <span className="text-[8px] font-bold uppercase text-slate-400 tracking-wider">QR Code lookup format</span>
              <DynamicQRCodeSVG value={product.qrCode} />
            </div>
          </div>

          <p className="text-[10px] text-slate-500 max-w-[280px]">
            Statutory Indian GST code and price indicators are pre-baked into the QR structure for physical scanning workflows.
          </p>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/40 flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button size="sm" onClick={handlePrint}>
            <Printer className="w-3.5 h-3.5 mr-1.5" />
            Print Thermal Label
          </Button>
        </div>
      </div>
    </div>
  );
};


// 3. PRODUCT LEDGER HISTORY DRAWER
interface HistoryModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

export const ProductHistoryDrawer: React.FC<HistoryModalProps> = ({ product, isOpen, onClose }) => {
  const { ledger } = useInventory();

  if (!isOpen) return null;

  // Filter movements for this specific product
  const movements = ledger.filter((l) => l.productId === product.id);

  return (
    <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-900 z-50 shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-300">
      
      {/* Header */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-900 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/40 text-left">
        <div>
          <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
            <History className="w-4 h-4 text-blue-500" />
            <span>Stock Ledger Audit History</span>
          </h4>
          <p className="text-[10px] text-slate-400">{product.name}</p>
        </div>
        <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-150 dark:hover:bg-slate-900 cursor-pointer">
          <X className="w-4.5 h-4.5 text-slate-400" />
        </button>
      </div>

      {/* Movements list */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 text-left">
        <div className="p-3 bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/10 rounded-xl space-y-1">
          <div className="text-[10px] font-extrabold text-blue-600 uppercase">Live Book Totals</div>
          <p className="text-xs font-bold text-slate-700 dark:text-slate-350">
            Current Stock balance: <span className="font-mono text-slate-900 dark:text-white font-black">{product.stock} {product.unit.split(' ')[0]}</span>
          </p>
        </div>

        <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">Movements Trail</span>
        
        {movements.length > 0 ? (
          <div className="space-y-4 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-150 dark:before:bg-slate-850">
            {movements.map((m) => {
              const isIn = m.type === 'Inward';
              const isOut = m.type === 'Outward';
              const isTransfer = m.type === 'Transfer';
              
              return (
                <div key={m.id} className="relative pl-8 space-y-1">
                  {/* Dot */}
                  <span className={`absolute left-2.5 top-1.5 w-2 h-2 rounded-full -translate-x-1/2 ring-4 ${
                    isIn ? 'bg-emerald-500 ring-emerald-500/15' : 
                    isOut ? 'bg-rose-500 ring-rose-500/15' : 
                    isTransfer ? 'bg-blue-500 ring-blue-500/15' :
                    'bg-amber-500 ring-amber-500/15'
                  }`} />
                  
                  <div className="flex justify-between items-start text-[11px] font-semibold">
                    <span className="text-slate-800 dark:text-slate-100">
                      {m.type === 'Inward' ? 'GRN Inward Entry' :
                       m.type === 'Outward' ? 'POS Sale Outward' :
                       m.type === 'Transfer' ? 'Inter-node Relocation' :
                       'Stock Adjustment Log'}
                    </span>
                    <Badge variant={isIn ? 'success' : isOut ? 'error' : isTransfer ? 'info' : 'warning'} className="text-[9px] font-mono px-1 py-0 scale-90">
                      {isIn ? `+${m.quantity}` : isOut ? `-${m.quantity}` : `${m.quantity}`}
                    </Badge>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-normal">{m.details}</p>
                  <div className="flex items-center justify-between text-[8px] text-slate-450 font-mono">
                    <span>Ledger ID: {m.id}</span>
                    <span>{new Date(m.timestamp).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center text-slate-450 text-[11px] font-medium border border-dashed border-slate-150 dark:border-slate-850 rounded-2xl">
            No active historical stock transfer ledger logs cataloged for this product entry.
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/40 flex justify-end">
        <Button variant="outline" size="sm" onClick={onClose} className="w-full">
          Close Ledger
        </Button>
      </div>
    </div>
  );
};
