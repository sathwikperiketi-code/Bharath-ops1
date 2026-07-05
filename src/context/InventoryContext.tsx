import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  demoProducts,
  demoSuppliers,
  demoWarehouses,
  demoCustomers,
  demoPurchaseOrders,
  demoSalesOrders,
  Product as BaseProduct,
  Supplier,
  Warehouse,
  Customer,
  PurchaseOrder,
  SalesOrder
} from '../data/demoData';
import { useToast } from '../components/ui/Toast';
import { useApp } from './AppContext';

export type { Customer, Supplier, Warehouse, PurchaseOrder, SalesOrder };

export interface Product extends BaseProduct {
  qrCode: string;
  gstPercent: number; // e.g. 18, 12, 5
  brand: string;
  subcategory: string;
  description: string;
  mrp: number;
  safetyStock: number;
  reorderLevel: number;
  rackNumber: string;
  shelfNumber: string;
  batchNumber: string;
  expiryDate: string; // YYYY-MM-DD
  status: 'Active' | 'Archived' | 'Draft';
  supplierId: string;
  tags: string[];
  notes: string;
}

export interface PurchaseRequest {
  id: string;
  supplierName: string;
  productName: string;
  productId: string;
  quantity: number;
  rate: number;
  status: 'Pending' | 'Approved' | 'PO Created' | 'Rejected';
  date: string;
}

export interface LedgerEntry {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  type: 'Inward' | 'Outward' | 'Transfer' | 'Adjustment';
  quantity: number;
  previousStock: number;
  newStock: number;
  warehouseId: string;
  details: string;
  timestamp: string;
}

export interface AIRecommendation {
  id: string;
  type: 'Low Stock' | 'Over Stock' | 'Expiry Risk' | 'Warehouse Imbalance' | 'Supplier Delay';
  productName: string;
  productId: string;
  currentStock: number;
  threshold: number;
  suggestedAction: string;
  suggestedValue: string; // e.g. "150 Units"
  suggestedSupplier?: string;
  suggestedWarehouse?: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Scheduled';
}

interface InventoryContextType {
  products: Product[];
  suppliers: Supplier[];
  warehouses: Warehouse[];
  customers: Customer[];
  purchaseOrders: PurchaseOrder[];
  salesOrders: SalesOrder[];
  purchaseRequests: PurchaseRequest[];
  ledger: LedgerEntry[];
  aiRecommendations: AIRecommendation[];
  
  // State setters for integration
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  setSalesOrders: React.Dispatch<React.SetStateAction<SalesOrder[]>>;
  setLedger: React.Dispatch<React.SetStateAction<LedgerEntry[]>>;
  setAiRecommendations: React.Dispatch<React.SetStateAction<AIRecommendation[]>>;
  
  // Basic CRUD
  addProduct: (p: Partial<Product>) => void;
  updateProduct: (id: string, p: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  duplicateProduct: (id: string) => void;
  archiveProduct: (id: string) => void;
  
  // Stock Workflows
  addGRN: (p: { productId: string; warehouseId: string; quantity: number; batchNumber: string; expiryDate: string; rackNumber: string; shelfNumber: string }) => void;
  performSalesScan: (productId: string, quantity: number, customerId: string) => void;
  transferStock: (p: { productId: string; sourceWhId: string; destWhId: string; quantity: number; reason: string }) => void;
  adjustStock: (p: { productId: string; warehouseId: string; quantity: number; type: 'damaged' | 'lost' | 'expired' | 'manual'; reason: string }) => void;
  
  // Purchase Actions
  createPurchaseRequest: (pr: Omit<PurchaseRequest, 'id' | 'status' | 'date'>) => void;
  approvePurchaseRequest: (id: string) => void;
  rejectPurchaseRequest: (id: string) => void;
  createPurchaseOrder: (po: Omit<PurchaseOrder, 'id'>) => void;
  
  // AI Recommendations
  approveRecommendation: (id: string, modifiedQty?: number) => void;
  rejectRecommendation: (id: string) => void;
  scheduleRecommendation: (id: string) => void;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();
  const { addAuditLog } = useApp();

  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>(demoSuppliers);
  const [warehouses, setWarehouses] = useState<Warehouse[]>(demoWarehouses);
  const [customers, setCustomers] = useState<Customer[]>(demoCustomers);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(demoPurchaseOrders);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>(demoSalesOrders);
  
  const [purchaseRequests, setPurchaseRequests] = useState<PurchaseRequest[]>([
    { id: 'PR-101', supplierName: 'Bharat Industrial Supplier 01 Ltd', productName: 'Maggi 2-Min Masala Noodles - Batch 001', productId: 'prod-1', quantity: 200, rate: 110, status: 'Pending', date: '2026-07-01' },
    { id: 'PR-102', supplierName: 'Bharat Industrial Supplier 04 Ltd', productName: 'Tata Salt Iodized (1kg) - Batch 004', productId: 'prod-4', quantity: 500, rate: 21, status: 'Pending', date: '2026-07-02' },
  ]);

  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [aiRecommendations, setAiRecommendations] = useState<AIRecommendation[]>([]);

  // Initialize and enrich 300 Products on mount
  useEffect(() => {
    const enriched: Product[] = demoProducts.map((p, idx) => {
      // Determine brand based on template name
      let brand = 'Generic';
      if (p.name.includes('Maggi')) brand = 'Maggi';
      else if (p.name.includes('Parle-G')) brand = 'Parle-G';
      else if (p.name.includes('Amul')) brand = 'Amul';
      else if (p.name.includes('Tata')) brand = 'Tata';
      else if (p.name.includes('Britannia')) brand = 'Britannia';
      else if (p.name.includes('Aashirvaad')) brand = 'Aashirvaad';
      else if (p.name.includes('Fortune')) brand = 'Fortune';
      else if (p.name.includes('Daawat')) brand = 'Daawat';
      else if (p.name.includes('Surf Excel')) brand = 'Surf Excel';
      else if (p.name.includes('Dettol')) brand = 'Dettol';
      else if (p.name.includes('Colgate')) brand = 'Colgate';
      else if (p.name.includes('Vim')) brand = 'Vim';
      else if (p.name.includes('Bajaj')) brand = 'Bajaj';
      else if (p.name.includes('Havells')) brand = 'Havells';
      else if (p.name.includes('Crompton')) brand = 'Crompton';
      else if (p.name.includes('Philips')) brand = 'Philips';
      else if (p.name.includes('Raymond')) brand = 'Raymond';
      else if (p.name.includes('Peter England')) brand = 'Peter England';
      else if (p.name.includes('Manyavar')) brand = 'Manyavar';
      else if (p.name.includes('Asian Paints')) brand = 'Asian Paints';
      else if (p.name.includes('Pidilite')) brand = 'Pidilite';
      else if (p.name.includes('Supreme')) brand = 'Supreme';
      else if (p.name.includes('Astral')) brand = 'Astral';

      // GST Rates (Indian Slabs: 5%, 12%, 18%)
      let gstPercent = 18;
      if (p.category.includes('Food')) gstPercent = 5;
      else if (p.category.includes('Apparel')) gstPercent = 12;

      // Expiry Dates (some within 30-90 days, some further)
      const expiryDays = 30 + (idx % 12) * 45;
      const expDate = new Date();
      expDate.setDate(expDate.getDate() + expiryDays);
      const expiryDateStr = expDate.toISOString().split('T')[0];

      return {
        ...p,
        qrCode: `QR-${p.sku}-${p.barcode.substring(6)}`,
        gstPercent,
        brand,
        subcategory: p.category.includes('Food') ? 'Snacks & Staple' : 'Commercial Assets',
        description: `Premium quality ${p.name} commercial packaging batch. Full compliance verification matching high-grade standard protocols.`,
        mrp: Math.round(p.price * 1.25),
        safetyStock: Math.round(p.minStock * 0.5),
        reorderLevel: Math.round(p.minStock * 1.2),
        rackNumber: `Rack-${1 + (idx % 8)}`,
        shelfNumber: `Shelf-${1 + (idx % 4)}`,
        batchNumber: `BAT-${100 + (idx % 200)}`,
        expiryDate: expiryDateStr,
        status: 'Active' as const,
        supplierId: `sup-${1 + (idx % 50)}`,
        tags: [brand, p.category.split(' ')[0]],
        notes: 'Store in a climate-controlled commercial bay area.'
      };
    });
    setProducts(enriched);

    // Initialize ledger entries for initial stocks
    const initialLedgers: LedgerEntry[] = enriched.slice(0, 10).map((p, idx) => ({
      id: `LED-${Date.now() - idx * 100000}`,
      productId: p.id,
      productName: p.name,
      sku: p.sku,
      type: 'Inward',
      quantity: p.stock,
      previousStock: 0,
      newStock: p.stock,
      warehouseId: p.warehouseId,
      details: 'Initial inventory stock audit import',
      timestamp: new Date(Date.now() - idx * 3600000).toISOString()
    }));
    setLedger(initialLedgers);

    // Initialize 5 actionable AI Recommendations
    const recommendations: AIRecommendation[] = [
      {
        id: 'REC-001',
        type: 'Low Stock',
        productName: 'Maggi 2-Min Masala Noodles - Batch 001',
        productId: 'prod-1',
        currentStock: 15,
        threshold: 50,
        suggestedAction: 'Auto-reorder buffer restock',
        suggestedValue: '150 Units',
        suggestedSupplier: 'Bharat Industrial Supplier 01 Ltd',
        suggestedWarehouse: 'Mumbai Logistics Hub (HQ)',
        status: 'Pending'
      },
      {
        id: 'REC-002',
        type: 'Low Stock',
        productName: 'Tata Salt Iodized (1kg) - Batch 004',
        productId: 'prod-4',
        currentStock: 8,
        threshold: 40,
        suggestedAction: 'Safety stock replenishment request',
        suggestedValue: '100 Units',
        suggestedSupplier: 'Bharat Industrial Supplier 04 Ltd',
        suggestedWarehouse: 'Mumbai Logistics Hub (HQ)',
        status: 'Pending'
      },
      {
        id: 'REC-003',
        type: 'Expiry Risk',
        productName: 'Amul Taaza Toned Milk (1L) - Batch 003',
        productId: 'prod-3',
        currentStock: 48,
        threshold: 20,
        suggestedAction: 'Inter-warehouse transfer suggested to high-velocity nodes',
        suggestedValue: '30 Units',
        suggestedWarehouse: 'Retail Store',
        status: 'Pending'
      },
      {
        id: 'REC-004',
        type: 'Warehouse Imbalance',
        productName: 'Fortune Soyabean Health Oil (1L) - Batch 008',
        productId: 'prod-8',
        currentStock: 120,
        threshold: 80,
        suggestedAction: 'Redistribute overstocked node Mumbai to deficit node Chennai',
        suggestedValue: '50 Units',
        suggestedWarehouse: 'Chennai Port Export Terminal',
        status: 'Pending'
      },
      {
        id: 'REC-005',
        type: 'Supplier Delay',
        productName: 'Supreme High-Density Polyethylene Water Pipe - Batch 023',
        productId: 'prod-23',
        currentStock: 12,
        threshold: 30,
        suggestedAction: 'Swap to alternate verified GIDC local supplier',
        suggestedValue: '30 Units',
        suggestedSupplier: 'Bharat Industrial Supplier 12 Ltd',
        status: 'Pending'
      }
    ];
    setAiRecommendations(recommendations);
  }, []);

  // CRUD Actions
  const addProduct = (p: Partial<Product>) => {
    const newId = `prod-${products.length + 1}`;
    const newProduct: Product = {
      id: newId,
      name: p.name || 'New Product Spec',
      sku: p.sku || `SKU-${Date.now().toString().substring(6)}`,
      barcode: p.barcode || `890${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      qrCode: p.qrCode || `QR-PROD-${Date.now().toString().substring(8)}`,
      category: p.category || 'FMCG - Food',
      price: p.price || 100,
      cost: p.cost || 80,
      stock: p.stock || 0,
      minStock: p.minStock || 10,
      hsnCode: p.hsnCode || '19023010',
      unit: p.unit || 'Unit',
      warehouseId: p.warehouseId || 'wh-1',
      gstPercent: p.gstPercent || 18,
      brand: p.brand || 'Generic',
      subcategory: p.subcategory || 'General Staples',
      description: p.description || 'Enterprise batch definition.',
      mrp: p.mrp || Math.round((p.price || 100) * 1.25),
      safetyStock: p.safetyStock || Math.round((p.minStock || 10) * 0.5),
      reorderLevel: p.reorderLevel || Math.round((p.minStock || 10) * 1.2),
      rackNumber: p.rackNumber || 'Rack-A1',
      shelfNumber: p.shelfNumber || 'Shelf-S1',
      batchNumber: p.batchNumber || `BAT-${Math.floor(100 + Math.random() * 900)}`,
      expiryDate: p.expiryDate || new Date(Date.now() + 180 * 24 * 3600 * 1000).toISOString().split('T')[0],
      status: p.status || 'Active',
      supplierId: p.supplierId || 'sup-1',
      tags: p.tags || [],
      notes: p.notes || ''
    };
    setProducts((prev) => [newProduct, ...prev]);

    // Ledger Entry
    if (newProduct.stock > 0) {
      const entry: LedgerEntry = {
        id: `LED-${Date.now()}`,
        productId: newProduct.id,
        productName: newProduct.name,
        sku: newProduct.sku,
        type: 'Inward',
        quantity: newProduct.stock,
        previousStock: 0,
        newStock: newProduct.stock,
        warehouseId: newProduct.warehouseId,
        details: 'Initial catalogue stock registration',
        timestamp: new Date().toISOString()
      };
      setLedger((prev) => [entry, ...prev]);
    }

    addAuditLog(
      'Product Cataloged',
      `Product ${newProduct.name} cataloged with HSN ${newProduct.hsnCode} and stock ${newProduct.stock}.`,
      'low'
    );
    showToast('Product Cataloged', `${newProduct.name} successfully registered.`, 'success');
  };

  const updateProduct = (id: string, updatedFields: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const res = { ...p, ...updatedFields };
          // If stock was directly changed, add ledger
          if (updatedFields.stock !== undefined && updatedFields.stock !== p.stock) {
            const entry: LedgerEntry = {
              id: `LED-${Date.now()}`,
              productId: p.id,
              productName: p.name,
              sku: p.sku,
              type: updatedFields.stock > p.stock ? 'Inward' : 'Outward',
              quantity: Math.abs(updatedFields.stock - p.stock),
              previousStock: p.stock,
              newStock: updatedFields.stock,
              warehouseId: p.warehouseId,
              details: 'Manual stock adjust correction',
              timestamp: new Date().toISOString()
            };
            setLedger((prevL) => [entry, ...prevL]);
          }
          return res;
        }
        return p;
      })
    );
    addAuditLog('Product Updated', `Product ID ${id} attributes updated.`, 'low');
    showToast('Product Updated', `Modifications compiled to active catalogues.`, 'success');
  };

  const deleteProduct = (id: string) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    setProducts((prev) => prev.filter((p) => p.id !== id));
    addAuditLog('Product Deleted', `Removed product ${target.name} (SKU: ${target.sku}) from registry.`, 'medium');
    showToast('Product Removed', `${target.name} has been removed.`, 'success');
  };

  const duplicateProduct = (id: string) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    const dup: Product = {
      ...target,
      id: `prod-${Date.now()}`,
      name: `${target.name} (Copy)`,
      sku: `${target.sku}-DUP`,
      barcode: `890${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      qrCode: `QR-DUP-${Date.now().toString().substring(8)}`
    };
    setProducts((prev) => [dup, ...prev]);
    showToast('Product Duplicated', `Created clone as ${dup.name}.`, 'success');
  };

  const archiveProduct = (id: string) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'Archived' as const } : p)));
    showToast('Product Archived', 'Status toggled to inactive.', 'info');
  };

  // Stock Workflows
  const addGRN = (p: {
    productId: string;
    warehouseId: string;
    quantity: number;
    batchNumber: string;
    expiryDate: string;
    rackNumber: string;
    shelfNumber: string;
  }) => {
    setProducts((prev) =>
      prev.map((prod) => {
        if (prod.id === p.productId) {
          const newStock = prod.stock + p.quantity;
          const entry: LedgerEntry = {
            id: `LED-${Date.now()}`,
            productId: prod.id,
            productName: prod.name,
            sku: prod.sku,
            type: 'Inward',
            quantity: p.quantity,
            previousStock: prod.stock,
            newStock,
            warehouseId: p.warehouseId,
            details: `Goods Receipt Note (GRN) under batch ${p.batchNumber}.`,
            timestamp: new Date().toISOString()
          };
          setLedger((prevL) => [entry, ...prevL]);
          return {
            ...prod,
            stock: newStock,
            warehouseId: p.warehouseId,
            batchNumber: p.batchNumber,
            expiryDate: p.expiryDate,
            rackNumber: p.rackNumber,
            shelfNumber: p.shelfNumber
          };
        }
        return prod;
      })
    );
    const target = products.find((pr) => pr.id === p.productId);
    addAuditLog('Goods Received', `GRN complete: Added ${p.quantity} Units for ${target?.name || p.productId}.`, 'medium');
    showToast('GRN Completed', `Added ${p.quantity} Units to warehouse registry.`, 'success');
  };

  const performSalesScan = (productId: string, quantity: number, customerId: string) => {
    setProducts((prev) =>
      prev.map((prod) => {
        if (prod.id === productId) {
          const newStock = Math.max(0, prod.stock - quantity);
          const entry: LedgerEntry = {
            id: `LED-${Date.now()}`,
            productId: prod.id,
            productName: prod.name,
            sku: prod.sku,
            type: 'Outward',
            quantity,
            previousStock: prod.stock,
            newStock,
            warehouseId: prod.warehouseId,
            details: `Point-Of-Sale scan deduction for client ID ${customerId}.`,
            timestamp: new Date().toISOString()
          };
          setLedger((prevL) => [entry, ...prevL]);
          return { ...prod, stock: newStock };
        }
        return prod;
      })
    );

    const target = products.find((pr) => pr.id === productId);
    const customer = customers.find((c) => c.id === customerId);
    
    // Create actual SalesOrder
    const totalAmt = (target?.price || 100) * quantity;
    const gstAmt = Math.round(totalAmt * 0.18);
    const newSO: SalesOrder = {
      id: `SO-${Date.now().toString().substring(8)}`,
      customerName: customer?.name || 'Walk-in Client',
      date: new Date().toISOString().split('T')[0],
      total: totalAmt + gstAmt,
      gstAmount: gstAmt,
      status: 'Paid',
      itemsCount: 1
    };
    setSalesOrders((prev) => [newSO, ...prev]);

    addAuditLog('Sales Dispatch', `Deducted ${quantity} Units for ${target?.name || productId} via barcode checkout.`, 'medium');
    showToast('Checkout Complete', `Invoiced ₹${(totalAmt + gstAmt).toLocaleString('en-IN')} with matched SGST/CGST.`, 'success');
  };

  const transferStock = (p: {
    productId: string;
    sourceWhId: string;
    destWhId: string;
    quantity: number;
    reason: string;
  }) => {
    setProducts((prev) =>
      prev.map((prod) => {
        if (prod.id === p.productId) {
          const newStock = Math.max(0, prod.stock - p.quantity);
          const entryOut: LedgerEntry = {
            id: `LED-${Date.now()}-OUT`,
            productId: prod.id,
            productName: prod.name,
            sku: prod.sku,
            type: 'Transfer',
            quantity: p.quantity,
            previousStock: prod.stock,
            newStock,
            warehouseId: p.sourceWhId,
            details: `Transferred OUT to ${p.destWhId}. Reason: ${p.reason}`,
            timestamp: new Date().toISOString()
          };
          
          const entryIn: LedgerEntry = {
            id: `LED-${Date.now()}-IN`,
            productId: prod.id,
            productName: prod.name,
            sku: prod.sku,
            type: 'Transfer',
            quantity: p.quantity,
            previousStock: prod.stock, // simulated relative
            newStock: prod.stock, // simplified
            warehouseId: p.destWhId,
            details: `Transferred IN from ${p.sourceWhId}. Reason: ${p.reason}`,
            timestamp: new Date().toISOString()
          };

          setLedger((prevL) => [entryOut, entryIn, ...prevL]);
          return { ...prod, stock: newStock, warehouseId: p.destWhId };
        }
        return prod;
      })
    );
    const target = products.find((pr) => pr.id === p.productId);
    const sName = warehouses.find((w) => w.id === p.sourceWhId)?.name || p.sourceWhId;
    const dName = warehouses.find((w) => w.id === p.destWhId)?.name || p.destWhId;
    
    addAuditLog('Stock Transferred', `Transferred ${p.quantity} units of ${target?.name} from ${sName} to ${dName}.`, 'medium');
    showToast('Transfer complete', `Relocated stock ledger successfully.`, 'success');
  };

  const adjustStock = (p: {
    productId: string;
    warehouseId: string;
    quantity: number;
    type: 'damaged' | 'lost' | 'expired' | 'manual';
    reason: string;
  }) => {
    setProducts((prev) =>
      prev.map((prod) => {
        if (prod.id === p.productId) {
          const diff = p.quantity; // Quantity adjusted
          const newStock = Math.max(0, prod.stock - diff);
          const entry: LedgerEntry = {
            id: `LED-${Date.now()}`,
            productId: prod.id,
            productName: prod.name,
            sku: prod.sku,
            type: 'Adjustment',
            quantity: diff,
            previousStock: prod.stock,
            newStock,
            warehouseId: p.warehouseId,
            details: `Stock adjustment type (${p.type.toUpperCase()}). Reason: ${p.reason}`,
            timestamp: new Date().toISOString()
          };
          setLedger((prevL) => [entry, ...prevL]);
          return { ...prod, stock: newStock };
        }
        return prod;
      })
    );
    const target = products.find((pr) => pr.id === p.productId);
    addAuditLog('Stock Adjusted', `Adjusted ${p.quantity} units of ${target?.name}. Type: ${p.type}.`, 'high');
    showToast('Ledger Adjusted', 'Stock balance discrepancy corrected in book ledgers.', 'success');
  };

  // Purchase Actions
  const createPurchaseRequest = (pr: Omit<PurchaseRequest, 'id' | 'status' | 'date'>) => {
    const newPR: PurchaseRequest = {
      ...pr,
      id: `PR-${100 + purchaseRequests.length + 1}`,
      status: 'Pending',
      date: new Date().toISOString().split('T')[0]
    };
    setPurchaseRequests((prev) => [newPR, ...prev]);
    showToast('Purchase Request Filed', `Request filed to replenish ${newPR.productName}.`, 'success');
  };

  const approvePurchaseRequest = (id: string) => {
    setPurchaseRequests((prev) =>
      prev.map((pr) => {
        if (pr.id === id) {
          // Trigger actual PO generation
          const newPO: PurchaseOrder = {
            id: `PO-2026-${String(purchaseOrders.length + 1).padStart(3, '0')}`,
            supplierName: pr.supplierName,
            date: new Date().toISOString().split('T')[0],
            total: pr.quantity * pr.rate,
            gstAmount: Math.round(pr.quantity * pr.rate * 0.18),
            status: 'Approved',
            itemsCount: 1
          };
          setPurchaseOrders((prevOrders) => [newPO, ...prevOrders]);
          addAuditLog('PO Created', `Automatically created restock order ${newPO.id} from approved PR ${id}.`, 'medium');
          return { ...pr, status: 'PO Created' as const };
        }
        return pr;
      })
    );
    showToast('Request Approved', 'Dispatched Purchase Order to vendor portal.', 'success');
  };

  const rejectPurchaseRequest = (id: string) => {
    setPurchaseRequests((prev) => prev.map((pr) => (pr.id === id ? { ...pr, status: 'Rejected' as const } : pr)));
    showToast('Request Rejected', 'Filing cancelled.', 'info');
  };

  const createPurchaseOrder = (po: Omit<PurchaseOrder, 'id'>) => {
    const newPO: PurchaseOrder = {
      ...po,
      id: `PO-2026-${String(purchaseOrders.length + 1).padStart(3, '0')}`
    };
    setPurchaseOrders((prev) => [newPO, ...prev]);
    addAuditLog('PO Created', `Created manual Purchase Order ${newPO.id} to supplier ${newPO.supplierName}.`, 'medium');
    showToast('PO Created', `Restock PO ${newPO.id} issued.`, 'success');
  };

  // AI intelligence actions
  const approveRecommendation = (id: string, modifiedQty?: number) => {
    const rec = aiRecommendations.find((r) => r.id === id);
    if (!rec) return;

    if (rec.type === 'Low Stock' || rec.type === 'Supplier Delay') {
      const qtyStr = rec.suggestedValue.split(' ')[0];
      const parsedQty = modifiedQty || Number(qtyStr) || 150;
      const prod = products.find((p) => p.id === rec.productId);
      const supplierName = rec.suggestedSupplier || 'Bharat Industrial Supplier 01 Ltd';
      
      // Auto-creates approved purchase request
      const newPR: PurchaseRequest = {
        id: `PR-AI-${Date.now().toString().substring(8)}`,
        supplierName,
        productName: rec.productName,
        productId: rec.productId,
        quantity: parsedQty,
        rate: prod?.cost || 80,
        status: 'Approved', // Pre-approved by owner
        date: new Date().toISOString().split('T')[0]
      };
      setPurchaseRequests((prev) => [newPR, ...prev]);

      // Automatically generates Restock Order!
      const newPO: PurchaseOrder = {
        id: `PO-2026-${String(purchaseOrders.length + 1).padStart(3, '0')}`,
        supplierName,
        date: new Date().toISOString().split('T')[0],
        total: parsedQty * (prod?.cost || 80),
        gstAmount: Math.round(parsedQty * (prod?.cost || 80) * 0.18),
        status: 'Approved',
        itemsCount: 1
      };
      setPurchaseOrders((prevOrders) => [newPO, ...prevOrders]);

      addAuditLog('AI Recommendation Executed', `Owner approved low stock purchase restock of ${parsedQty} Units for ${rec.productName}.`, 'high');
      showToast('AI restock dispatched', `Issued PO-2026-${purchaseOrders.length + 1} to vendor.`, 'success');

    } else if (rec.type === 'Warehouse Imbalance' || rec.type === 'Expiry Risk') {
      const qty = 30; // default suggest transfer
      const prod = products.find((p) => p.id === rec.productId);
      
      if (prod) {
        transferStock({
          productId: prod.id,
          sourceWhId: prod.warehouseId,
          destWhId: rec.suggestedWarehouse || 'wh-4',
          quantity: qty,
          reason: `AI optimized balance correction (${rec.type})`
        });
      }
    }

    setAiRecommendations((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'Approved' as const } : r)));
  };

  const rejectRecommendation = (id: string) => {
    setAiRecommendations((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'Rejected' as const } : r)));
    showToast('AI Suggestion Dismissed', 'Audit recommendation filed as dismissed.', 'info');
  };

  const scheduleRecommendation = (id: string) => {
    setAiRecommendations((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'Scheduled' as const } : r)));
    showToast('Recommendation Scheduled', 'Action slated for end-of-quarter audits.', 'info');
  };

  return (
    <InventoryContext.Provider
      value={{
        products,
        suppliers,
        warehouses,
        customers,
        purchaseOrders,
        salesOrders,
        purchaseRequests,
        ledger,
        aiRecommendations,
        setProducts,
        setCustomers,
        setSalesOrders,
        setLedger,
        setAiRecommendations,
        addProduct,
        updateProduct,
        deleteProduct,
        duplicateProduct,
        archiveProduct,
        addGRN,
        performSalesScan,
        transferStock,
        adjustStock,
        createPurchaseRequest,
        approvePurchaseRequest,
        rejectPurchaseRequest,
        createPurchaseOrder,
        approveRecommendation,
        rejectRecommendation,
        scheduleRecommendation
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};
