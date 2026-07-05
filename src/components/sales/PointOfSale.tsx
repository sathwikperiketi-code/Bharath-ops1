import React, { useState, useMemo, useRef } from 'react';
import { useInventory, Product } from '../../context/InventoryContext';
import { useApp } from '../../context/AppContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useToast } from '../ui/Toast';
import {
  ShoppingCart, Search, Tag, Users, CreditCard, ChevronRight, Play, Pause,
  Plus, Minus, Trash2, ShieldAlert, CheckCircle, Ticket, RotateCcw, AlertTriangle,
  UserPlus, FileText, Printer, ScanLine, X, Landmark, Percent, QrCode
} from 'lucide-react';

interface ParkedCart {
  id: string;
  name: string;
  items: Array<{ product: Product; qty: number }>;
  customerName: string;
  customerId: string;
  timestamp: string;
}

export const PointOfSale: React.FC = () => {
  const {
    products,
    customers,
    setProducts,
    setCustomers,
    setSalesOrders,
    setLedger,
    showToast
  } = useInventory();

  const { addAuditLog } = useApp();

  // Search, categories, filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [barcodeInput, setBarcodeInput] = useState('');

  // Active Transaction State
  const [cart, setCart] = useState<Array<{ product: Product; qty: number }>>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('cust-1'); // Default to Arjun Sharma or Walk-in
  const [discountType, setDiscountType] = useState<'percent' | 'flat'>('percent');
  const [discountValue, setDiscountValue] = useState(0);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'UPI' | 'Card' | 'Bank Transfer' | 'Credit Account'>('Cash');
  const [shippingCharge, setShippingCharge] = useState(0);

  // Held (Parked) Carts
  const [parkedCarts, setParkedCarts] = useState<ParkedCart[]>([]);
  const [parkCartName, setParkCartName] = useState('');
  const [isParkOpen, setIsParkOpen] = useState(false);

  // Printable Invoice/Receipt Modal
  const [printedReceipt, setPrintedReceipt] = useState<any | null>(null);

  // Walk-in Customer Registration Modal
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [newCustomerForm, setNewCustomerForm] = useState({
    name: '',
    phone: '',
    email: '',
    group: 'Retail',
    state: 'Maharashtra'
  });

  // Returns / Exchanges Portal
  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const [returnInvoiceNo, setReturnInvoiceNo] = useState('');
  const [matchedInvoice, setMatchedInvoice] = useState<any | null>(null);
  const [returnItems, setReturnItems] = useState<Array<{ name: string; qty: number; refundRate: number; returnQty: number }>>([]);
  const [returnReason, setReturnReason] = useState('Damaged batch delivery replacement');

  // Favorites (Quick Click Grid)
  const favoriteProducts = useMemo(() => {
    return products.slice(0, 8); // Grab first 8 products for quick favorites
  }, [products]);

  // Categories list
  const categories = useMemo(() => {
    const list = new Set(products.map((p) => p.category));
    return ['All', ...Array.from(list)];
  }, [products]);

  // Catalog filtered products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.barcode.includes(searchTerm);
      const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
      return matchSearch && matchCat && p.status !== 'Archived';
    });
  }, [products, searchTerm, selectedCategory]);

  // Selected Customer details
  const activeCustomer = useMemo(() => {
    return customers.find((c) => c.id === selectedCustomerId) || customers[0];
  }, [customers, selectedCustomerId]);

  // Automatic Indian GST splits & totals
  const billingTotals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
    
    // Coupon validator
    let discountAmount = 0;
    if (discountValue > 0) {
      if (discountType === 'percent') {
        discountAmount = Math.round(subtotal * (discountValue / 100));
      } else {
        discountAmount = discountValue;
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);

    // Determine GST rates. CGST (9%) + SGST (9%) = 18% standard, or IGST (18%) if out of Maharashtra (HQ)
    const isOutOfState = activeCustomer && activeCustomer.state && activeCustomer.state !== 'Maharashtra';
    
    // In actual ERP, HSN code splits are calculated row by row. Let's do exact sum:
    let cgst = 0;
    let sgst = 0;
    let igst = 0;

    cart.forEach((item) => {
      // Calculate row-level pricing and apply prorated discount
      const rowSubtotal = item.product.price * item.qty;
      const rowRatio = subtotal > 0 ? rowSubtotal / subtotal : 0;
      const rowDiscount = discountAmount * rowRatio;
      const rowBase = Math.max(0, rowSubtotal - rowDiscount);

      const rate = item.product.gstPercent || 18;
      const rowTax = rowBase * (rate / 100);

      if (isOutOfState) {
        igst += rowTax;
      } else {
        cgst += rowTax / 2;
        sgst += rowTax / 2;
      }
    });

    const totalTax = cgst + sgst + igst;
    const netTotal = discountedSubtotal + totalTax + shippingCharge;
    const roundedTotal = Math.round(netTotal);
    const roundOff = Number((roundedTotal - netTotal).toFixed(2));

    return {
      subtotal,
      discountAmount,
      discountedSubtotal,
      cgst: Math.round(cgst),
      sgst: Math.round(sgst),
      igst: Math.round(igst),
      totalTax: Math.round(totalTax),
      shippingCharge,
      roundOff,
      total: roundedTotal
    };
  }, [cart, discountType, discountValue, activeCustomer, shippingCharge]);

  // Cart operations
  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      showToast('Inventory Alert', `"${product.name}" is currently out of stock.`, 'warning');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.qty >= product.stock) {
          showToast('Buffer Block', `Cannot add more. Restocking buffer exceeded (Max: ${product.stock} units).`, 'warning');
          return prev;
        }
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const updateCartQty = (pId: string, q: number) => {
    const matched = products.find((p) => p.id === pId);
    if (!matched) return;

    if (q > matched.stock) {
      showToast('Buffer Limit', `Requested quantity exceeds active inventory stock of ${matched.stock} units.`, 'warning');
      return;
    }

    if (q < 1) return;
    setCart((prev) =>
      prev.map((item) => (item.product.id === pId ? { ...item, qty: q } : item))
    );
  };

  const removeFromCart = (pId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== pId));
  };

  // Barcode / Scanner simulation
  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput) return;

    const matched = products.find(
      (p) =>
        p.barcode === barcodeInput ||
        p.sku.toLowerCase() === barcodeInput.toLowerCase()
    );

    if (matched) {
      addToCart(matched);
      showToast('Laser Scanned', `Matched "${matched.name}" SKU: ${matched.sku}`, 'success');
      setBarcodeInput('');
    } else {
      showToast('Lookup Failed', `No material matched barcode code "${barcodeInput}".`, 'error');
    }
  };

  // Apply Coupon Codes
  const handleApplyCoupon = () => {
    if (!couponCode) return;
    const code = couponCode.toUpperCase().trim();

    if (code === 'WELCOME10') {
      setDiscountType('percent');
      setDiscountValue(10);
      setAppliedCoupon('WELCOME10');
      showToast('Coupon Applied', 'Registered 10% wholesale client discount.', 'success');
    } else if (code === 'DISCOUNT100') {
      setDiscountType('flat');
      setDiscountValue(100);
      setAppliedCoupon('DISCOUNT100');
      showToast('Coupon Applied', 'Registered ₹100 flat discount.', 'success');
    } else {
      showToast('Invalid Code', 'Corporate coupon code is invalid or expired.', 'error');
    }
    setCouponCode('');
  };

  const handleRemoveCoupon = () => {
    setDiscountValue(0);
    setAppliedCoupon(null);
    showToast('Coupon Cleared', 'Prorated invoice discounts removed.', 'info');
  };

  // Hold / Resume Cart (Parking)
  const handleHoldCart = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const name = parkCartName.trim() || `Queue Parked #${parkedCarts.length + 1}`;
    const newPark: ParkedCart = {
      id: `PARK-${Date.now()}`,
      name,
      items: [...cart],
      customerName: activeCustomer?.name || 'Walk-In Customer',
      customerId: selectedCustomerId,
      timestamp: new Date().toLocaleTimeString('en-IN')
    };

    setParkedCarts((prev) => [newPark, ...prev]);
    setCart([]);
    setParkCartName('');
    setIsParkOpen(false);
    showToast('Cart Parked', `Saved transaction draft for "${name}".`, 'info');
  };

  const resumeParkedCart = (pCart: ParkedCart) => {
    setCart(pCart.items);
    setSelectedCustomerId(pCart.customerId);
    setParkedCarts((prev) => prev.filter((x) => x.id !== pCart.id));
    showToast('Cart Restored', `Loaded active cart draft: ${pCart.name}`, 'success');
  };

  const deleteParkedCart = (id: string) => {
    setParkedCarts((prev) => prev.filter((x) => x.id !== id));
    showToast('Draft Cleared', 'Held cart draft discarded.', 'info');
  };

  // Quick Walk-In customer creation
  const handleRegisterCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerForm.name || !newCustomerForm.phone) {
      showToast('Error', 'Name and mobile are mandatory.', 'error');
      return;
    }

    const newId = `cust-${Date.now().toString().substring(8)}`;
    const newCust = {
      id: newId,
      name: newCustomerForm.name,
      phone: newCustomerForm.phone,
      email: newCustomerForm.email || `${newCustomerForm.name.toLowerCase().replace(/ /g, '')}@gmail.com`,
      address: 'MIDC Phase III Commercial Market',
      city: 'Mumbai',
      state: newCustomerForm.state,
      outstandingBalance: 0,
      creditLimit: 50000,
      loyaltyPoints: 0,
      group: newCustomerForm.group
    };

    setCustomers((prev) => [newCust, ...prev]);
    setSelectedCustomerId(newId);
    setIsRegisterOpen(false);
    showToast('Partner Registered', `Registered ${newCustomerForm.name} in CRM books.`, 'success');
    setNewCustomerForm({ name: '', phone: '', email: '', group: 'Retail', state: 'Maharashtra' });
  };

  // POS Complete Checkout Process
  const handlePOSCheckout = () => {
    if (cart.length === 0) {
      showToast('Validation Failed', 'Checkout cart is currently empty.', 'warning');
      return;
    }

    // Gated Credit Limit validation if Credit Account is chosen
    const outstanding = activeCustomer?.outstandingBalance || 0;
    const limit = activeCustomer?.creditLimit || 50000;
    const remainingLimit = limit - outstanding;

    if (paymentMethod === 'Credit Account') {
      if (billingTotals.total > remainingLimit) {
        showToast(
          'Credit Gated',
          `Insufficient credit margin! Left: ₹${remainingLimit.toLocaleString('en-IN')}, Order Total: ₹${billingTotals.total.toLocaleString('en-IN')}`,
          'error'
        );
        return;
      }
    }

    // Deduct stock counts, append ledger movements
    setProducts((prev) =>
      prev.map((prod) => {
        const cartItem = cart.find((item) => item.product.id === prod.id);
        if (cartItem) {
          const nextStock = Math.max(0, prod.stock - cartItem.qty);
          return { ...prod, stock: nextStock };
        }
        return prod;
      })
    );

    // Create Outward inventory movements
    const newLedgerEntries = cart.map((item, idx) => ({
      id: `LED-${Date.now()}-${idx}`,
      productId: item.product.id,
      productName: item.product.name,
      sku: item.product.sku,
      type: 'Outward' as const,
      quantity: item.qty,
      previousStock: item.product.stock,
      newStock: Math.max(0, item.product.stock - item.qty),
      warehouseId: item.product.warehouseId || 'wh-1',
      details: `POS Sale checkout INV-${Date.now().toString().substring(7)}`,
      timestamp: new Date().toISOString()
    }));

    setLedger((prevL) => [...newLedgerEntries, ...prevL]);

    // Update Customer profile loyalty points and outstanding balances
    const earnedPoints = Math.round(billingTotals.total * 0.01); // 1% points reward
    const billingDebit = paymentMethod === 'Credit Account' ? billingTotals.total : 0;

    setCustomers((prev) =>
      prev.map((cust) => {
        if (cust.id === selectedCustomerId) {
          return {
            ...cust,
            outstandingBalance: (cust.outstandingBalance || 0) + billingDebit,
            loyaltyPoints: (cust.loyaltyPoints || 0) + earnedPoints
          };
        }
        return cust;
      })
    );

    // Register active SalesOrder
    const invoiceNumber = `INV-${Date.now().toString().substring(6)}`;
    const newSO = {
      id: `SO-${Date.now().toString().substring(8)}`,
      customerName: activeCustomer?.name || 'Walk-in Client',
      date: new Date().toISOString().split('T')[0],
      total: billingTotals.total,
      gstAmount: billingTotals.totalTax,
      status: paymentMethod === 'Credit Account' ? 'Pending' as const : 'Paid' as const,
      itemsCount: cart.length
    };
    setSalesOrders((prev) => [newSO, ...prev]);

    // Set Receipt Details for Printable view
    setPrintedReceipt({
      invoiceNo: invoiceNumber,
      date: new Date().toLocaleDateString('en-IN'),
      time: new Date().toLocaleTimeString('en-IN'),
      customer: activeCustomer,
      items: [...cart],
      totals: { ...billingTotals },
      paymentMethod,
      loyaltyEarned: earnedPoints,
      operator: 'Arjun Sharma (Cashier HQ)'
    });

    // Logging & Cleaning
    addAuditLog(
      'POS Sale Confirmed',
      `Processed POS cash settlement invoice ${invoiceNumber} for ₹${billingTotals.total.toLocaleString('en-IN')} via ${paymentMethod}. Stock deducted.`,
      'medium'
    );

    setCart([]);
    showToast('Order Complete', `Invoiced ₹${billingTotals.total.toLocaleString('en-IN')} successfully!`, 'success');
  };

  // returns lookup
  const handleReturnLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnInvoiceNo) return;

    // Simulate finding invoice
    const invNo = returnInvoiceNo.toUpperCase().trim();
    if (invNo.startsWith('INV-')) {
      // Create mockup invoice items
      const mockItems = [
        { name: 'Maggi 2-Min Masala Noodles', qty: 20, refundRate: 120, returnQty: 0 },
        { name: 'Tata Salt Iodized (1kg)', qty: 10, refundRate: 24, returnQty: 0 }
      ];
      setMatchedInvoice({
        id: invNo,
        customerName: 'sai Prasad Retailers',
        customerId: 'cust-1',
        date: '24/06/2026',
        items: mockItems,
        total: 2640,
        paymentMethod: 'UPI'
      });
      setReturnItems(mockItems);
    } else {
      showToast('Invoice Not Found', 'No matched record exists for that reference.', 'error');
    }
  };

  const handleReturnSubmit = () => {
    const totalToRefund = returnItems.reduce((sum, item) => sum + item.refundRate * item.returnQty, 0);
    if (totalToRefund === 0) {
      showToast('Validation Error', 'Please select at least 1 item to return.', 'warning');
      return;
    }

    // Simulate restoring stock
    setProducts((prev) =>
      prev.map((prod) => {
        const returned = returnItems.find((r) => prod.name === r.name && r.returnQty > 0);
        if (returned) {
          return { ...prod, stock: prod.stock + returned.returnQty };
        }
        return prod;
      })
    );

    addAuditLog(
      'POS Sales Return',
      `Processed return receipt for invoice ${matchedInvoice.id}. Restored stock. Refund credit note issued.`,
      'medium'
    );

    showToast('Refund Complete', `Refund credit note issued for ₹${totalToRefund.toLocaleString('en-IN')}`, 'success');
    setIsReturnOpen(false);
    setMatchedInvoice(null);
    setReturnInvoiceNo('');
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-400">Point of Sale</h2>
          <p className="text-xl font-black text-slate-900 dark:text-white mt-1">Cashier Checkout Register</p>
        </div>

        {/* Top auxiliary workflows */}
        <div className="flex gap-2">
          <Button size="xs" variant="outline" className="text-[10px] h-8 gap-1.5" onClick={() => setIsReturnOpen(true)}>
            <RotateCcw className="w-3.5 h-3.5 text-rose-500" /> POS Returns Portal
          </Button>
          <Button size="xs" variant="outline" className="text-[10px] h-8 gap-1.5" onClick={() => setIsParkOpen(true)}>
            <Pause className="w-3.5 h-3.5 text-amber-500" /> Parked Carts ({parkedCarts.length})
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: PRODUCT EXPLORER CATALOG */}
        <div className="lg:col-span-7 space-y-4">
          <Card variant="default" className="p-0">
            {/* Header / Barcode Simulator */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-900 flex flex-col sm:flex-row gap-3">
              {/* Manual Barcode input */}
              <form onSubmit={handleBarcodeSubmit} className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-lg px-2.5 py-1.5 flex items-center gap-2">
                <ScanLine className="w-4 h-4 text-blue-600 shrink-0" />
                <input
                  type="text"
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  placeholder="Scan barcode or type SKU (e.g. 890123...) and hit Enter"
                  className="w-full bg-transparent border-0 outline-none text-xs text-slate-850 dark:text-slate-150 font-mono"
                />
              </form>

              {/* General catalog search */}
              <div className="sm:w-64 bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-lg px-2.5 py-1.5 flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search catalog..."
                  className="w-full bg-transparent border-0 outline-none text-xs text-slate-850 dark:text-slate-150"
                />
              </div>
            </div>

            {/* Category Pills Scroller */}
            <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-900 flex gap-1.5 overflow-x-auto scrollbar-none bg-slate-50/40 dark:bg-slate-900/10">
              {categories.slice(0, 6).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`cursor-pointer px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border transition-all whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-500 hover:text-slate-750 dark:hover:text-slate-200'
                  }`}
                >
                  {cat.replace('FMCG - ', '')}
                </button>
              ))}
            </div>

            {/* FAVORITES SHELF */}
            {searchTerm === '' && selectedCategory === 'All' && (
              <div className="p-4 border-b border-slate-100 dark:border-slate-900 space-y-2">
                <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider flex items-center gap-1">
                  <Tag className="w-3 h-3 text-amber-500" /> Quick-Pick Favorites Shelf
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {favoriteProducts.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => addToCart(p)}
                      className="cursor-pointer text-left p-2.5 bg-slate-50/50 hover:bg-blue-50/40 dark:bg-slate-900/20 dark:hover:bg-blue-950/10 border border-slate-150 dark:border-slate-850 rounded-xl transition-all hover:scale-[1.02] flex flex-col justify-between h-18 text-[11px]"
                    >
                      <div className="font-bold text-slate-800 dark:text-slate-250 truncate w-full">{p.name}</div>
                      <div className="flex justify-between items-baseline mt-1">
                        <strong className="text-blue-600 dark:text-blue-450 font-black">₹{p.price}</strong>
                        <span className={`text-[8px] font-mono font-extrabold ${p.stock <= p.minStock ? 'text-rose-500' : 'text-slate-450'}`}>
                          {p.stock} units
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* COMPREHENSIVE PRODUCT CATALOG */}
            <CardContent className="p-4 max-h-[420px] overflow-y-auto">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredProducts.length === 0 ? (
                  <div className="col-span-full text-center py-12 text-slate-400 font-mono text-xs">
                    No active inventory materials matched filters.
                  </div>
                ) : (
                  filteredProducts.slice(0, 24).map((p) => {
                    const isLow = p.stock <= p.minStock;
                    const isOut = p.stock <= 0;

                    return (
                      <div
                        key={p.id}
                        onClick={() => !isOut && addToCart(p)}
                        className={`p-3 border border-slate-150 dark:border-slate-850 bg-white dark:bg-slate-950 rounded-xl flex flex-col justify-between h-32 transition-all shadow-xs relative overflow-hidden group ${
                          isOut ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-blue-500 hover:shadow-md hover:scale-[1.01]'
                        }`}
                      >
                        <div className="space-y-1">
                          {/* Image Avatar Placeholder */}
                          <div className="flex justify-between items-start">
                            <Badge className="text-[7px] py-0 font-mono tracking-widest">{p.sku}</Badge>
                            {isLow && (
                              <Badge variant="destructive" className="text-[7px] py-0">
                                {isOut ? 'STOCKOUT' : 'BUFFER ALERT'}
                              </Badge>
                            )}
                          </div>
                          <h4 className="font-bold text-[11.5px] text-slate-800 dark:text-slate-150 line-clamp-2 mt-1 leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {p.name}
                          </h4>
                        </div>

                        <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-900 pt-2">
                          <div className="space-y-0.5">
                            <span className="text-[12px] font-black font-mono text-slate-900 dark:text-white">
                              ₹{p.price}
                            </span>
                            <div className="text-[8px] font-mono text-slate-400">
                              GST: {p.gstPercent || 18}%
                            </div>
                          </div>
                          <div className="text-right text-[9px] font-bold text-slate-400">
                            Stock: <span className={isLow ? 'text-rose-500 font-black' : 'text-slate-650 dark:text-slate-350'}>{p.stock}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN: ACTIVE SHOPPING CART & SETTLE PANEL */}
        <div className="lg:col-span-5 space-y-4">
          <Card variant="default" className="border-blue-500/20 dark:border-blue-900/30">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900 flex flex-row justify-between items-center">
              <CardTitle className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                <ShoppingCart className="w-4 h-4 text-blue-600" />
                <span>Active Settle Cart</span>
              </CardTitle>
              <Badge variant="default" className="font-mono">{cart.length} Lines</Badge>
            </CardHeader>

            {/* Customer Selector CRM lookup */}
            <div className="p-3 bg-slate-50/50 dark:bg-slate-900/20 border-b border-slate-100 dark:border-slate-900 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider flex items-center gap-1">
                  <Users className="w-3 h-3 text-blue-500" /> CRM Customer Account
                </span>
                <button onClick={() => setIsRegisterOpen(true)} className="cursor-pointer text-[9px] font-bold text-blue-600 hover:underline flex items-center gap-0.5">
                  <UserPlus className="w-3 h-3" /> Quick Add
                </button>
              </div>
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 outline-none font-bold"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>

              {/* Customer credit limit card */}
              {activeCustomer && (
                <div className="flex justify-between text-[10px] bg-white dark:bg-slate-950 p-2 border border-slate-150 dark:border-slate-900 rounded-lg">
                  <div>
                    <span className="text-slate-400">Balance Outstanding:</span>
                    <strong className="ml-1 text-rose-500 font-mono font-extrabold">
                      ₹{(activeCustomer.outstandingBalance || 0).toLocaleString('en-IN')}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Loyalty Pool:</span>
                    <strong className="ml-1 text-purple-600 font-mono">
                      {(activeCustomer.loyaltyPoints || 0)} Pts
                    </strong>
                  </div>
                </div>
              )}
            </div>

            {/* Cart Items list */}
            <CardContent className="p-3 max-h-[220px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-900">
              {cart.length === 0 ? (
                <div className="text-center py-12 text-slate-400 font-mono text-[10px] space-y-2">
                  <ShoppingCart className="w-6 h-6 text-slate-350 mx-auto" />
                  <p>Cart registry is currently empty.</p>
                  <p className="text-[9px] text-slate-450">Scan a barcode or click catalog items above.</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.product.id} className="py-2.5 flex items-center justify-between text-xs font-semibold">
                    <div className="space-y-0.5 max-w-[50%]">
                      <h5 className="font-bold text-slate-800 dark:text-slate-200 truncate">{item.product.name}</h5>
                      <span className="text-[9px] font-mono text-slate-400 block">Unit price: ₹{item.product.price}</span>
                    </div>

                    {/* Quantity Selector */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateCartQty(item.product.id, item.qty - 1)}
                        className="cursor-pointer w-5 h-5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono text-xs w-6 text-center">{item.qty}</span>
                      <button
                        onClick={() => updateCartQty(item.product.id, item.qty + 1)}
                        className="cursor-pointer w-5 h-5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="text-right flex items-center gap-2">
                      <span className="font-black text-[12px] font-mono text-slate-900 dark:text-white">
                        ₹{(item.product.price * item.qty).toLocaleString('en-IN')}
                      </span>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="cursor-pointer text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>

            {/* Coupons / Discount Bar */}
            <div className="p-3 border-t border-b border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/10 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider flex items-center gap-1">
                  <Ticket className="w-3.5 h-3.5 text-indigo-500" /> Apply Promo Coupon
                </span>
                {appliedCoupon && (
                  <button onClick={handleRemoveCoupon} className="cursor-pointer text-[8px] font-bold text-rose-500 hover:underline">
                    Clear ({appliedCoupon})
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="e.g. WELCOME10, DISCOUNT100"
                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 outline-none font-mono"
                  disabled={!!appliedCoupon}
                />
                <Button size="xs" variant="outline" className="text-[10px] h-8" onClick={handleApplyCoupon} disabled={!!appliedCoupon}>
                  Apply
                </Button>
              </div>
            </div>

            {/* Indian GST splits & subtotals calculations display */}
            <div className="p-3 space-y-1.5 text-xs font-semibold border-b border-slate-100 dark:border-slate-900 text-slate-650 dark:text-slate-350">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-mono">₹{billingTotals.subtotal.toLocaleString('en-IN')}</span>
              </div>
              {billingTotals.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Prorated Promo Discount</span>
                  <span className="font-mono">-₹{billingTotals.discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              {billingTotals.igst > 0 ? (
                <div className="flex justify-between">
                  <span>Integrated GST (IGST @ 18%)</span>
                  <span className="font-mono">₹{billingTotals.igst.toLocaleString('en-IN')}</span>
                </div>
              ) : (
                <>
                  <div className="flex justify-between">
                    <span>Central GST (CGST @ 9%)</span>
                    <span className="font-mono">₹{billingTotals.cgst.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>State GST (SGST @ 9%)</span>
                    <span className="font-mono">₹{billingTotals.sgst.toLocaleString('en-IN')}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between">
                <span>Shipping &amp; Delivery Freight</span>
                <input
                  type="number"
                  value={shippingCharge}
                  onChange={(e) => setShippingCharge(Number(e.target.value))}
                  className="w-16 bg-slate-100 dark:bg-slate-900 border-0 text-right px-1 text-xs outline-none rounded font-mono font-bold"
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>Statutory Round-Off</span>
                <span className="font-mono">₹{billingTotals.roundOff}</span>
              </div>
              <div className="flex justify-between text-base font-black text-slate-900 dark:text-white pt-2 border-t border-dashed border-slate-100 dark:border-slate-900">
                <span>NET PAYABLE TOTAL</span>
                <span className="font-mono text-lg text-blue-600 dark:text-blue-400">
                  ₹{billingTotals.total.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Payment Method Selector & Checkout Button */}
            <div className="p-4 bg-slate-50/50 dark:bg-slate-900/10 space-y-3.5">
              <div className="space-y-1.5">
                <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5 text-blue-500" /> Payment Settlement Method
                </span>
                <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold">
                  {(['Cash', 'UPI', 'Card', 'Credit Account'] as const).map((method) => (
                    <button
                      key={method}
                      onClick={() => setPaymentMethod(method as any)}
                      className={`cursor-pointer py-2 px-1.5 rounded-lg border text-center transition-all ${
                        paymentMethod === method
                          ? 'bg-blue-600 border-blue-600 text-white font-extrabold shadow-sm'
                          : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-650 dark:text-slate-350'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {/* Settle Action */}
              <Button
                className="w-full h-11 text-xs font-black uppercase tracking-wider bg-emerald-600 hover:bg-emerald-700 shadow-md gap-1.5"
                onClick={handlePOSCheckout}
                disabled={cart.length === 0}
              >
                <CheckCircle className="w-4 h-4" /> Finalize Settle Sale
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* MODAL 1: WALK-IN CUSTOMER REGISTER */}
      {isRegisterOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xs font-black uppercase tracking-wider">
                  Quick CRM Registration
                </CardTitle>
                <CardDescription className="text-[10px]">
                  Add walk-in corporate buyers to lock invoice loyalty logs
                </CardDescription>
              </div>
              <button onClick={() => setIsRegisterOpen(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </CardHeader>

            <form onSubmit={handleRegisterCustomer}>
              <CardContent className="p-4 space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-450">Full Buyer Name</label>
                  <input
                    type="text"
                    required
                    value={newCustomerForm.name}
                    onChange={(e) => setNewCustomerForm({ ...newCustomerForm, name: e.target.value })}
                    placeholder="e.g. Sai Retailers Thane"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-450">Mobile Number</label>
                  <input
                    type="text"
                    required
                    value={newCustomerForm.phone}
                    onChange={(e) => setNewCustomerForm({ ...newCustomerForm, phone: e.target.value })}
                    placeholder="e.g. +91 90220 XXXX"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-450">Corporate Email</label>
                  <input
                    type="email"
                    value={newCustomerForm.email}
                    onChange={(e) => setNewCustomerForm({ ...newCustomerForm, email: e.target.value })}
                    placeholder="optional"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase text-slate-450">Customer State</label>
                    <input
                      type="text"
                      value={newCustomerForm.state}
                      onChange={(e) => setNewCustomerForm({ ...newCustomerForm, state: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase text-slate-450">Billing Tier</label>
                    <select
                      value={newCustomerForm.group}
                      onChange={(e) => setNewCustomerForm({ ...newCustomerForm, group: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                    >
                      <option value="Retail">Retail</option>
                      <option value="Wholesale">Wholesale</option>
                      <option value="Distributor">Distributor</option>
                    </select>
                  </div>
                </div>
              </CardContent>

              <div className="p-3 border-t border-slate-100 dark:border-slate-900 flex justify-end gap-1.5 bg-slate-50/50 dark:bg-slate-900/20">
                <Button variant="outline" size="xs" type="button" onClick={() => setIsRegisterOpen(false)}>Cancel</Button>
                <Button size="xs" type="submit">Compile Partner</Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* MODAL 2: PARKED CARTS DRAFTS */}
      {isParkOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                  <Pause className="w-4 h-4 text-amber-500" />
                  <span>Held Carts Registry</span>
                </CardTitle>
                <CardDescription className="text-[10px]">
                  Park current billing session to serve immediate queued customers
                </CardDescription>
              </div>
              <button onClick={() => setIsParkOpen(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </CardHeader>

            <CardContent className="p-5 space-y-4">
              {cart.length > 0 && (
                <form onSubmit={handleHoldCart} className="space-y-1.5 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-lg border border-slate-150 dark:border-slate-900">
                  <span className="text-[9px] font-black uppercase text-slate-400 block">Park Current Active Cart</span>
                  <div className="flex gap-2 mt-1">
                    <input
                      type="text"
                      required
                      value={parkCartName}
                      onChange={(e) => setParkCartName(e.target.value)}
                      placeholder="e.g. Queue A, Table 3..."
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                    />
                    <Button size="xs" className="bg-amber-600 hover:bg-amber-700 h-8 text-[11px]" type="submit">
                      Park Cart
                    </Button>
                  </div>
                </form>
              )}

              <div className="space-y-2">
                <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider">Parked draft folders ({parkedCarts.length})</span>
                <div className="space-y-2 max-h-[220px] overflow-y-auto">
                  {parkedCarts.length === 0 ? (
                    <div className="text-center py-8 text-[11px] text-slate-400">
                      No draft folders currently saved.
                    </div>
                  ) : (
                    parkedCarts.map((pc) => (
                      <div key={pc.id} className="p-3 border border-slate-150 dark:border-slate-850 rounded-lg flex items-center justify-between text-xs bg-slate-50/20">
                        <div className="space-y-0.5">
                          <strong className="text-slate-800 dark:text-slate-100 font-bold block">{pc.name}</strong>
                          <span className="text-[10px] text-slate-400 font-medium block">
                            {pc.customerName} | {pc.items.length} items | {pc.timestamp}
                          </span>
                        </div>
                        <div className="flex gap-1.5">
                          <Button size="xs" className="h-7 px-2.5 text-[10px] gap-1" onClick={() => resumeParkedCart(pc)}>
                            <Play className="w-3 h-3" /> Settle
                          </Button>
                          <button onClick={() => deleteParkedCart(pc.id)} className="cursor-pointer text-slate-400 hover:text-rose-500">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* MODAL 3: POS RETURNS & EXCHANGES PORTAL */}
      {isReturnOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                  <RotateCcw className="w-4 h-4 text-rose-500" />
                  <span>POS Sales Returns &amp; Exchanges</span>
                </CardTitle>
                <CardDescription className="text-[10px]">
                  Audit sales invoices and compile credit refunds.
                </CardDescription>
              </div>
              <button onClick={() => setIsReturnOpen(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </CardHeader>

            <CardContent className="p-5 space-y-4 max-h-[380px] overflow-y-auto">
              {/* Lookup bar */}
              <form onSubmit={handleReturnLookup} className="flex gap-2 bg-slate-50 dark:bg-slate-900 p-2 border border-slate-150 dark:border-slate-900 rounded-xl">
                <input
                  type="text"
                  required
                  value={returnInvoiceNo}
                  onChange={(e) => setReturnInvoiceNo(e.target.value)}
                  placeholder="Type Invoice ID (e.g. INV-125432)"
                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none font-mono"
                />
                <Button size="xs" className="h-8 text-[11px]" type="submit">
                  Search Record
                </Button>
              </form>

              {matchedInvoice ? (
                <div className="space-y-4">
                  {/* Summary */}
                  <div className="p-3 bg-slate-50 dark:bg-slate-900 p-3 rounded-lg border border-slate-150 dark:border-slate-900 text-xs text-slate-650 dark:text-slate-350 flex justify-between">
                    <div>
                      <span>Customer: <strong>{matchedInvoice.customerName}</strong></span>
                      <p className="text-[10px] text-slate-400 mt-1">Invoice cleared on: {matchedInvoice.date}</p>
                    </div>
                    <div className="text-right">
                      <span>Total Amount: <strong>₹{matchedInvoice.total}</strong></span>
                      <p className="text-[10px] text-slate-400 mt-1">Settle: {matchedInvoice.paymentMethod}</p>
                    </div>
                  </div>

                  {/* Items selector */}
                  <div className="space-y-1.5 text-xs">
                    <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider">Select Quantities to Refund</span>
                    <div className="space-y-2 max-h-[140px] overflow-y-auto">
                      {returnItems.map((item, idx) => (
                        <div key={idx} className="p-2 border border-slate-150 dark:border-slate-850 rounded-lg flex items-center justify-between">
                          <div>
                            <span className="font-bold text-slate-800 dark:text-slate-150">{item.name}</span>
                            <p className="text-[10px] text-slate-400">Sold: {item.qty} units | Rate: ₹{item.refundRate}</p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-slate-400 font-bold">Qty returning:</span>
                            <input
                              type="number"
                              min={0}
                              max={item.qty}
                              value={item.returnQty}
                              onChange={(e) => {
                                const val = Math.min(item.qty, Math.max(0, Number(e.target.value)));
                                setReturnItems((prev) =>
                                  prev.map((x, i) => (i === idx ? { ...x, returnQty: val } : x))
                                );
                              }}
                              className="w-12 bg-slate-150 dark:bg-slate-900 border-0 text-center px-1 text-xs outline-none rounded font-mono font-bold"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Reason */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase text-slate-450 block">Audit Reason for Refund</label>
                    <input
                      type="text"
                      required
                      value={returnReason}
                      onChange={(e) => setReturnReason(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>

                  <div className="text-right border-t border-slate-100 dark:border-slate-900 pt-3">
                    <strong className="text-xs text-slate-650 dark:text-slate-350">
                      Refund Amount: <span className="font-mono text-rose-500 font-black text-sm">₹{returnItems.reduce((sum, x) => sum + x.refundRate * x.returnQty, 0)}</span>
                    </strong>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400 font-mono text-xs">
                  Provide an active sales Invoice reference to load transaction files.
                </div>
              )}
            </CardContent>

            <div className="p-4 border-t border-slate-100 dark:border-slate-900 flex justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/30">
              <Button variant="outline" size="xs" type="button" onClick={() => setIsReturnOpen(false)}>Close Portal</Button>
              {matchedInvoice && (
                <Button size="xs" className="bg-rose-600 hover:bg-rose-700 h-8" onClick={handleReturnSubmit}>
                  Confirm Return &amp; Credit Refund
                </Button>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* --- PRINTABLE RECEIPT / INVOICE PREVIEW MODAL --- */}
      {printedReceipt && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl relative overflow-hidden">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                  <Printer className="w-4 h-4 text-blue-600" />
                  <span>Thermal Receipt Preview</span>
                </CardTitle>
                <CardDescription className="text-[10px]">Thermal print width: 80mm</CardDescription>
              </div>
              <button onClick={() => setPrintedReceipt(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </CardHeader>

            {/* Receipt Thermal Layout Content */}
            <CardContent className="p-6 text-slate-800 font-mono text-[11px] space-y-4 max-h-[350px] overflow-y-auto bg-yellow-500/5 select-text">
              {/* Header */}
              <div className="text-center space-y-1 pb-3 border-b border-dashed border-slate-200 dark:border-slate-800">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-white">BHARAT INDUSTRIAL ERP</h4>
                <p className="text-[9px] text-slate-500">MUMBAI HQ NODE - WESTERN SECTOR</p>
                <p className="text-[9px] text-slate-500">GSTIN: 27AAAAA1111A1Z1</p>
                <p className="text-[9px] text-slate-500">PH: +91 98765 43210</p>
              </div>

              {/* Order Info */}
              <div className="space-y-1 font-semibold">
                <div>Invoice: {printedReceipt.invoiceNo}</div>
                <div>Date: {printedReceipt.date} | Time: {printedReceipt.time}</div>
                <div>Buyer: {printedReceipt.customer?.name}</div>
                <div>GSTIN: {printedReceipt.customer?.gstin || 'Unregistered'}</div>
                <div>Method: {printedReceipt.paymentMethod}</div>
              </div>

              {/* Items Table */}
              <div className="border-t border-b border-dashed border-slate-250 dark:border-slate-800 py-2.5 space-y-1.5">
                <div className="flex justify-between font-black text-slate-900 dark:text-white text-[10px]">
                  <span>Item Description</span>
                  <span>Qty * Rate</span>
                  <span>Total</span>
                </div>
                {printedReceipt.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between">
                    <span className="truncate max-w-[50%]">{item.product.name}</span>
                    <span>{item.qty} * ₹{item.product.price}</span>
                    <span>₹{item.product.price * item.qty}</span>
                  </div>
                ))}
              </div>

              {/* Totals splits */}
              <div className="space-y-1 font-semibold text-right">
                <div className="flex justify-between">
                  <span>Gross Subtotal:</span>
                  <span>₹{printedReceipt.totals.subtotal}</span>
                </div>
                {printedReceipt.totals.discountAmount > 0 && (
                  <div className="flex justify-between">
                    <span>Discount:</span>
                    <span>-₹{printedReceipt.totals.discountAmount}</span>
                  </div>
                )}
                {printedReceipt.totals.igst > 0 ? (
                  <div className="flex justify-between">
                    <span>IGST (18%):</span>
                    <span>₹{printedReceipt.totals.igst}</span>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between">
                      <span>CGST (9%):</span>
                      <span>₹{printedReceipt.totals.cgst}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>SGST (9%):</span>
                      <span>₹{printedReceipt.totals.sgst}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between">
                  <span>Freight/Shipping:</span>
                  <span>₹{printedReceipt.totals.shippingCharge}</span>
                </div>
                <div className="flex justify-between">
                  <span>Round-off:</span>
                  <span>₹{printedReceipt.totals.roundOff}</span>
                </div>
                <div className="flex justify-between text-[13px] font-black text-slate-900 dark:text-white pt-2 border-t border-dashed border-slate-200 dark:border-slate-800">
                  <span>NET PAID TOTAL:</span>
                  <span>₹{printedReceipt.totals.total}</span>
                </div>
              </div>

              {/* Footer / QR Code */}
              <div className="text-center space-y-2 border-t border-dashed border-slate-200 dark:border-slate-800 pt-3 flex flex-col items-center">
                <QrCode className="w-12 h-12 text-slate-450" />
                <div className="text-[9px] text-slate-400">
                  Earned {printedReceipt.loyaltyEarned} loyalty points this cycle!
                </div>
                <div className="text-[8px] text-slate-400 italic">
                  E-Invoice validated. Thank you for using Bharat ERP.
                </div>
              </div>
            </CardContent>

            <div className="p-4 border-t border-slate-100 dark:border-slate-900 flex gap-2 bg-slate-50/50 dark:bg-slate-900/30">
              <Button variant="outline" size="xs" className="w-full" onClick={() => setPrintedReceipt(null)}>Cancel</Button>
              <Button size="xs" className="w-full gap-1.5" onClick={() => {
                showToast('Thermal Print Command', 'Triggered virtual ESC/POS driver port checkout spooling.', 'success');
                setPrintedReceipt(null);
              }}>
                <Printer className="w-3.5 h-3.5" /> Virtual Print
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
