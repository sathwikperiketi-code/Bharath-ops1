// High-Fidelity Indian Business Demo Data Generator
// Generated programmatically to achieve 300+ products, 50 suppliers, 200 customers, 50 employees, 5 warehouses, 100 POs, and 500 Sales Orders

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  hsnCode: string;
  unit: string;
  warehouseId: string;
}

export interface Supplier {
  id: string;
  name: string;
  gstin: string;
  phone: string;
  email: string;
  state: string;
  city: string;
  address: string;
}

export interface Customer {
  id: string;
  name: string;
  gstin?: string;
  phone: string;
  email: string;
  state: string;
  city: string;
  address: string;
  outstandingBalance?: number;
  loyaltyPoints?: number;
  creditLimit?: number;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  phone: string;
  email: string;
  salary: number;
  attendanceRate: number; // e.g. 96.5%
  status: 'Present' | 'Absent' | 'On Leave';
}

export interface Warehouse {
  id: string;
  name: string;
  city: string;
  state: string;
  capacity: number; // as percentage
  manager: string;
}

export interface PurchaseOrder {
  id: string;
  supplierName: string;
  date: string;
  total: number;
  gstAmount: number;
  status: 'Draft' | 'Sent' | 'Approved' | 'Received' | 'Cancelled';
  itemsCount: number;
}

export interface SalesOrder {
  id: string;
  customerName: string;
  date: string;
  total: number;
  gstAmount: number;
  status: 'Pending' | 'Shipped' | 'Invoiced' | 'Paid' | 'Returned';
  itemsCount: number;
}

const INDIAN_STATES = [
  'Maharashtra', 'Delhi NCR', 'Karnataka', 'Tamil Nadu', 'Gujarat', 
  'Telangana', 'Uttar Pradesh', 'West Bengal', 'Rajasthan', 'Kerala'
];

const CITIES: Record<string, string[]> = {
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Thane'],
  'Delhi NCR': ['New Delhi', 'Noida', 'Gurugram', 'Ghaziabad'],
  'Karnataka': ['Bengaluru', 'Mysuru', 'Hubli', 'Mangaluru'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
  'Telangana': ['Hyderabad', 'Secunderabad', 'Warangal'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Noida'],
  'West Bengal': ['Kolkata', 'Howrah', 'Darjeeling'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur'],
  'Kerala': ['Kochi', 'Trivandrum', 'Kozhikode']
};

const BRANDS = {
  FMCG: ['Maggi', 'Parle-G', 'Amul', 'Tata', 'Good Day', 'Britannia', 'Aashirvaad', 'Surf Excel', 'Fortune', 'Dettol', 'Colgate', 'Haldirams', 'Vim', 'Lipton', 'Saffola'],
  Electronics: ['Bajaj', 'Havells', 'Crompton', 'Philips', 'Usha', 'Syska'],
  Apparel: ['Raymond', 'Peter England', 'Fabindia', 'Manyavar'],
  Hardware: ['Asian Paints', 'Berger', 'Pidilite', 'Supreme', 'Astral']
};

const CATEGORIES = ['FMCG - Food', 'FMCG - Household', 'Electrical & Appliances', 'Apparel & Corporate Wear', 'Hardware & Industrial Polymers', 'Packaging Materials'];

// 1. Generate 5 Warehouses
export const demoWarehouses: Warehouse[] = [
  { id: 'wh-1', name: 'Mumbai Logistics Hub (HQ)', city: 'Mumbai', state: 'Maharashtra', capacity: 84, manager: 'Ramesh Kurup' },
  { id: 'wh-2', name: 'Delhi NCR Fulfillment Center', city: 'Noida', state: 'Delhi NCR', capacity: 92, manager: 'Sandeep Sharma' },
  { id: 'wh-3', name: 'Bengaluru Tech Storage Node', city: 'Bengaluru', state: 'Karnataka', capacity: 62, manager: 'Venkatesh Prasad' },
  { id: 'wh-4', name: 'Chennai Port Export Terminal', city: 'Chennai', state: 'Tamil Nadu', capacity: 41, manager: 'Muthu Rajan' },
  { id: 'wh-5', name: 'Gujarat GIDC Industrial Depot', city: 'Ahmedabad', state: 'Gujarat', capacity: 78, manager: 'Harish Mehta' }
];

// 2. Generate 50 Suppliers
export const demoSuppliers: Supplier[] = Array.from({ length: 50 }).map((_, i) => {
  const state = INDIAN_STATES[i % INDIAN_STATES.length];
  const cities = CITIES[state] || ['Mumbai'];
  const city = cities[i % cities.length];
  const indexStr = String(i + 1).padStart(2, '0');
  return {
    id: `sup-${i + 1}`,
    name: `Bharat Industrial Supplier ${indexStr} Ltd`,
    gstin: `27${Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join('')}F1Z${i % 9}`,
    phone: `+91 9833${indexStr}${Array.from({ length: 4 }, () => Math.floor(Math.random() * 10)).join('')}`,
    email: `contact@supplier${i + 1}.co.in`,
    state,
    city,
    address: `Plot ${100 + i * 4}, Industrial Area Phase ${1 + (i % 3)}, ${city}, ${state}`
  };
});

// 3. Generate 200 Customers
export const demoCustomers: Customer[] = Array.from({ length: 200 }).map((_, i) => {
  const state = INDIAN_STATES[i % INDIAN_STATES.length];
  const cities = CITIES[state] || ['Mumbai'];
  const city = cities[i % cities.length];
  const indexStr = String(i + 1).padStart(3, '0');
  const hasGstin = i % 3 !== 0; // 66% business customers with GSTIN
  return {
    id: `cust-${i + 1}`,
    name: i % 2 === 0 ? `Sai Enterprises ${indexStr}` : `Karan Retailers & Distributors ${indexStr}`,
    gstin: hasGstin ? `27${Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join('')}A1Z${i % 9}` : undefined,
    phone: `+91 9822${indexStr}${Array.from({ length: 3 }, () => Math.floor(Math.random() * 10)).join('')}`,
    email: `billing@customer${i + 1}.in`,
    state,
    city,
    address: `${40 + i * 2}, Commercial Complex, MG Road, ${city}, ${state}`
  };
});

// 4. Generate 50 Employees
const DEPARTMENTS = ['Logistics & Dispatch', 'Finance & Billing', 'Procurement & Supply Chain', 'Warehouse Operations', 'Human Resources', 'Sales & Accounts'];
const EMPLOYEE_ROLES = {
  'Logistics & Dispatch': ['Dispatch Officer', 'Fleet Supervisor', 'Delivery Partner'],
  'Finance & Billing': ['Senior Accountant', 'GST Auditor', 'Billing Executive'],
  'Procurement & Supply Chain': ['Procurement Manager', 'Supply Chain Analyst', 'Vendor Specialist'],
  'Warehouse Operations': ['Warehouse Manager', 'Inventory Associate', 'Forklift Operator'],
  'Human Resources': ['HR Recruiter', 'HR Generalist'],
  'Sales & Accounts': ['Account Manager', 'Sales Representative', 'Sales Executive']
};

export const demoEmployees: Employee[] = Array.from({ length: 50 }).map((_, i) => {
  const dept = DEPARTMENTS[i % DEPARTMENTS.length];
  const roles = EMPLOYEE_ROLES[dept as keyof typeof EMPLOYEE_ROLES] || ['Operator'];
  const role = roles[i % roles.length];
  const statusOptions: Array<'Present' | 'Absent' | 'On Leave'> = ['Present', 'Present', 'Present', 'Present', 'Absent', 'On Leave'];
  return {
    id: `emp-${i + 1}`,
    name: [
      'Arjun Nair', 'Divya Patel', 'Rajesh Kulkarni', 'Sanjay Dutt', 'Pritha Sen', 'Anjali Rao',
      'Amit Mishra', 'Kiran Bedi', 'Neha Sharma', 'Srinivas Murthy', 'Vijay Kumar', 'Jyoti Basu',
      'Manpreet Singh', 'Harish Rawat', 'Babu Lal', 'Ranganathan Pillai', 'Deepika Padukone', 'Sunil Gavaskar'
    ][i % 18] + ` (${i + 1})`,
    role,
    department: dept,
    phone: `+91 9110${String(i + 1).padStart(2, '0')}${Array.from({ length: 4 }, () => Math.floor(Math.random() * 10)).join('')}`,
    email: `staff.${i + 1}@bharaterp.com`,
    salary: 22000 + (i % 8) * 6000 + (dept === 'Finance & Billing' || dept === 'Procurement & Supply Chain' ? 12000 : 0),
    attendanceRate: Number((91 + (i % 9) * 1).toFixed(1)),
    status: statusOptions[Math.floor(Math.random() * statusOptions.length)]
  };
});

// 5. Generate 300 Products
const PRODUCT_TEMPLATES = [
  // FMCG - Food
  { name: 'Maggi 2-Min Masala Noodles', category: 'FMCG - Food', price: 140, cost: 110, hsn: '19023010', unit: 'Pack of 12' },
  { name: 'Parle-G Gluco Biscuits Family Pack', category: 'FMCG - Food', price: 90, cost: 70, hsn: '19053100', unit: 'Carton (48 packs)' },
  { name: 'Amul Taaza Toned Milk (1L)', category: 'FMCG - Food', price: 720, cost: 630, hsn: '04012000', unit: 'Crate (12 Litres)' },
  { name: 'Tata Salt Iodized (1kg)', category: 'FMCG - Food', price: 28, cost: 21, hsn: '25010021', unit: 'Bag of 25 Units' },
  { name: 'Britannia Good Day Butter Cookies', category: 'FMCG - Food', price: 120, cost: 95, hsn: '19053100', unit: 'Pack of 6' },
  { name: 'Britannia Premium White Bread', category: 'FMCG - Food', price: 45, cost: 34, hsn: '19059090', unit: 'Unit' },
  { name: 'Aashirvaad Shudh Chakki Atta (10kg)', category: 'FMCG - Food', price: 460, cost: 380, hsn: '11010000', unit: 'Bag' },
  { name: 'Fortune Soyabean Health Oil (1L)', category: 'FMCG - Food', price: 135, cost: 112, hsn: '15079010', unit: 'Bottle' },
  { name: 'Fortune Premium Kachi Ghani Mustard Oil (1L)', category: 'FMCG - Food', price: 175, cost: 142, hsn: '15141910', unit: 'Bottle' },
  { name: 'Daawat Rozana Gold Basmati Rice (5kg)', category: 'FMCG - Food', price: 395, cost: 310, hsn: '10063020', unit: 'Bag' },
  { name: 'Haldirams Bhujia Sev Extra Spicy', category: 'FMCG - Food', price: 110, cost: 85, hsn: '21069099', unit: 'Pack of 5' },
  
  // FMCG - Household
  { name: 'Surf Excel Easy Wash Detergent Powder (1kg)', category: 'FMCG - Household', price: 155, cost: 125, hsn: '34022010', unit: 'Pack' },
  { name: 'Dettol Liquid Handwash Refill (175ml)', category: 'FMCG - Household', price: 99, cost: 78, hsn: '34013011', unit: 'Pack' },
  { name: 'Colgate Strong Teeth Anticavity Toothpaste', category: 'FMCG - Household', price: 190, cost: 145, hsn: '33061020', unit: 'Pack of 3' },
  { name: 'Vim Dishwash Liquid Lemon Gel (250ml)', category: 'FMCG - Household', price: 65, cost: 48, hsn: '34022020', unit: 'Bottle' },
  
  // Electrical & Appliances
  { name: 'Bajaj Platini PX97 Torque Personal Air Cooler', category: 'Electrical & Appliances', price: 6200, cost: 4900, hsn: '84796000', unit: 'Unit' },
  { name: 'Havells Reo Tejas 1200mm Ceiling Fan', category: 'Electrical & Appliances', price: 1850, cost: 1420, hsn: '84145120', unit: 'Unit' },
  { name: 'Crompton Solarium Neo 15L Water Heater', category: 'Electrical & Appliances', price: 7400, cost: 5800, hsn: '85161000', unit: 'Unit' },
  { name: 'Philips Multi Grooming Trimmer Series 3000', category: 'Electrical & Appliances', price: 1499, cost: 1150, hsn: '85102000', unit: 'Unit' },
  
  // Apparel & Corporate Wear
  { name: 'Raymond Classic Cotton Formal White Shirt', category: 'Apparel & Corporate Wear', price: 1450, cost: 950, hsn: '62052000', unit: 'Unit' },
  { name: 'Peter England Men Slim Fit Suit Blazer', category: 'Apparel & Corporate Wear', price: 4999, cost: 3200, hsn: '62033300', unit: 'Unit' },
  { name: 'Manyavar Jacquard Silk Kurta Pajama Set', category: 'Apparel & Corporate Wear', price: 3499, cost: 2100, hsn: '62079990', unit: 'Unit' },
  
  // Hardware & Industrial Polymers
  { name: 'Asian Paints Apcolite Premium Satin Enamel (4L)', category: 'Hardware & Industrial Polymers', price: 1240, cost: 980, hsn: '32089021', unit: 'Can' },
  { name: 'Pidilite Fevicol SH Ultimate Wood Adhesive (1kg)', category: 'Hardware & Industrial Polymers', price: 245, cost: 195, hsn: '35061000', unit: 'Jar' },
  { name: 'Supreme High-Density Polyethylene Water Pipe', category: 'Hardware & Industrial Polymers', price: 1850, cost: 1450, hsn: '39172110', unit: 'Coil (50m)' },
  { name: 'Astral CPVC Pro Solvent Cement (250ml)', category: 'Hardware & Industrial Polymers', price: 180, cost: 135, hsn: '35069190', unit: 'Tin' }
];

export const demoProducts: Product[] = Array.from({ length: 300 }).map((_, i) => {
  const template = PRODUCT_TEMPLATES[i % PRODUCT_TEMPLATES.length];
  const idxStr = String(i + 1).padStart(3, '0');
  const variation = (i % 7) - 3; // Add price variation so items don't look identical
  const price = Math.max(12, Math.round(template.price * (1 + variation * 0.05)));
  const cost = Math.max(8, Math.round(template.cost * (1 + variation * 0.05)));
  
  return {
    id: `prod-${i + 1}`,
    name: `${template.name} - Batch ${idxStr}`,
    sku: `SKU-${template.category.substring(0, 3).toUpperCase()}-${idxStr}`,
    barcode: `890${Array.from({ length: 10 }, () => Math.floor(Math.random() * 10)).join('')}`,
    category: template.category,
    price,
    cost,
    stock: Math.max(5, 20 + (i % 25) * 8 - (i % 11 === 0 ? 30 : 0)), // Ensure some low stock
    minStock: 25 + (i % 5) * 10,
    hsnCode: template.hsn,
    unit: template.unit,
    warehouseId: `wh-${1 + (i % 5)}` // Assign across 5 warehouses
  };
});

// 6. Generate 100 Purchase Orders (Real historical & active POs)
export const demoPurchaseOrders: PurchaseOrder[] = Array.from({ length: 100 }).map((_, i) => {
  const supplier = demoSuppliers[i % demoSuppliers.length];
  const total = Math.round(45000 + (i % 12) * 18500 + (i % 5 === 0 ? 120000 : 0));
  const gstAmount = Math.round(total * 0.18); // 18% standard GST
  const statuses: PurchaseOrder['status'][] = ['Draft', 'Sent', 'Approved', 'Received', 'Received', 'Received', 'Cancelled'];
  const status = i < 15 ? statuses[i % 3] : 'Received'; // Older POs are mostly Received
  
  return {
    id: `PO-2026-${String(i + 1).padStart(3, '0')}`,
    supplierName: supplier.name,
    date: new Date(Date.now() - (i * 3 + 1) * 24 * 3600 * 1000).toISOString().split('T')[0], // spaced over the past year
    total,
    gstAmount,
    status,
    itemsCount: 3 + (i % 6)
  };
});

// 7. Generate 500 Sales Orders (Extensive 1-year sales list)
export const demoSalesOrders: SalesOrder[] = Array.from({ length: 500 }).map((_, i) => {
  const customer = demoCustomers[i % demoCustomers.length];
  const total = Math.round(8500 + (i % 25) * 2950 + (i % 8 === 0 ? 45000 : 0));
  const gstAmount = Math.round(total * 0.18);
  const statuses: SalesOrder['status'][] = ['Pending', 'Shipped', 'Invoiced', 'Paid', 'Paid', 'Paid', 'Paid', 'Returned'];
  const status = i < 30 ? statuses[i % 5] : 'Paid'; // older ones are fully paid
  
  return {
    id: `SO-2026-${String(i + 1).padStart(3, '0')}`,
    customerName: customer.name,
    date: new Date(Date.now() - (i * 0.7) * 24 * 3600 * 1000).toISOString().split('T')[0], // Spread over the last ~1 year
    total,
    gstAmount,
    status,
    itemsCount: 2 + (i % 5)
  };
});

// 8. Generate 1 Year Revenue trend for beautiful charts
export const generateRevenueTrend = (timeframe: string) => {
  switch (timeframe) {
    case 'Daily':
      return Array.from({ length: 15 }).map((_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (14 - i));
        return {
          label: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
          revenue: 35000 + (i % 4) * 8000 + Math.floor(Math.random() * 5000),
          profit: 8500 + (i % 4) * 2500 + Math.floor(Math.random() * 1500),
          purchases: 20000 + (i % 3) * 6000 + Math.floor(Math.random() * 4000)
        };
      });
    case 'Weekly':
      return Array.from({ length: 12 }).map((_, i) => {
        return {
          label: `Week ${i + 1}`,
          revenue: 180000 + (i % 3) * 45000 + Math.floor(Math.random() * 20000),
          profit: 42000 + (i % 3) * 12000 + Math.floor(Math.random() * 8000),
          purchases: 110000 + (i % 2) * 30000 + Math.floor(Math.random() * 15000)
        };
      });
    case 'Quarterly':
      return [
        { label: 'Q1 FY26', revenue: 2450000, profit: 540000, purchases: 1650000 },
        { label: 'Q2 FY26', revenue: 2980000, profit: 680000, purchases: 1980000 },
        { label: 'Q3 FY26', revenue: 3850000, profit: 890000, purchases: 2450000 },
        { label: 'Q4 FY26 (Forecast)', revenue: 4280000, profit: 980000, purchases: 2800000 }
      ];
    case 'Yearly':
      return [
        { label: 'FY23', revenue: 8400000, profit: 1650000, purchases: 5800000 },
        { label: 'FY24', revenue: 10200000, profit: 2100000, purchases: 6900000 },
        { label: 'FY25', revenue: 13500000, profit: 2950000, purchases: 9100000 },
        { label: 'FY26 (Current)', revenue: 16800000, profit: 3820000, purchases: 11200000 }
      ];
    case 'Monthly':
    default:
      return [
        { label: 'Jul 25', revenue: 420000, profit: 95000, purchases: 280000 },
        { label: 'Aug 25', revenue: 490000, profit: 110000, purchases: 320000 },
        { label: 'Sep 25', revenue: 410000, profit: 89000, purchases: 290000 },
        { label: 'Oct 25 (Diwali)', revenue: 850000, profit: 220000, purchases: 510000 },
        { label: 'Nov 25', revenue: 530000, profit: 125000, purchases: 380000 },
        { label: 'Dec 25', revenue: 610000, profit: 140000, purchases: 410000 },
        { label: 'Jan 26', revenue: 580000, profit: 130000, purchases: 390000 },
        { label: 'Feb 26', revenue: 640000, profit: 155000, purchases: 430000 },
        { label: 'Mar 26', revenue: 890000, profit: 210000, purchases: 590000 },
        { label: 'Apr 26', revenue: 520000, profit: 115000, purchases: 340000 },
        { label: 'May 26', revenue: 550000, profit: 120000, purchases: 360000 },
        { label: 'Jun 26 (Latest)', revenue: 680000, profit: 165000, purchases: 450000 }
      ];
  }
};
