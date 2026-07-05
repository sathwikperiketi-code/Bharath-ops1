import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from '../components/ui/Toast';
import { useApp } from './AppContext';
import { demoEmployees, demoSuppliers, demoProducts } from '../data/demoData';

// Types
export interface Employee {
  id: string;
  employeeId: string;
  name: string;
  photo: string;
  department: string;
  designation: string;
  email: string;
  phone: string;
  emergencyContact: string;
  joiningDate: string;
  employmentType: 'Full-Time' | 'Part-Time' | 'Contract' | 'Intern';
  salaryBand: 'Band A' | 'Band B' | 'Band C' | 'Band D';
  salary: number;
  reportingManager: string;
  skills: string[];
  certifications: string[];
  experience: number; // in years
  status: 'Active' | 'On Leave' | 'Suspended' | 'Pending Onboarding';
  attendanceRate: number;
  performanceScore: number; // 1-100 scale
  birthday: string; // MM-DD
  anniversary: string; // YYYY-MM-DD
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  date: string;
  checkIn: string;
  checkOut: string;
  status: 'Present' | 'Absent' | 'Late' | 'Half Day';
  overtimeHours: number;
  latenessMins: number;
  location: string;
  qrVerified: boolean;
  latitude?: number;
  longitude?: number;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  type: 'Casual Leave' | 'Sick Leave' | 'Earned Leave' | 'Maternity Leave' | 'Emergency Leave';
  startDate: string;
  endDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  dateApplied: string;
}

export interface ShiftRoster {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  date: string;
  shift: 'Morning (06:00 - 14:00)' | 'Evening (14:00 - 22:00)' | 'Night (22:00 - 06:00)' | 'Custom Shift' | 'Weekly Off';
}

export interface EmployeeDocument {
  id: string;
  employeeId: string;
  name: string;
  type: 'Aadhaar Card' | 'PAN Card' | 'Degree Certificate' | 'Experience Letter' | 'Offer Letter';
  uploadedAt: string;
  status: 'Verified' | 'Pending Review' | 'Rejected';
  fileSize: string;
}

export interface PerformanceReview {
  id: string;
  employeeId: string;
  employeeName: string;
  reviewerName: string;
  reviewDate: string;
  cycle: 'H1 2026' | 'Annual 2025';
  rating: number; // 1 to 5
  achievements: string;
  goals: string;
  status: 'Draft' | 'Submitted';
}

export interface HrTask {
  id: string;
  title: string;
  description: string;
  assignedToId: string;
  assignedToName: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  deadline: string;
  status: 'To Do' | 'In Progress' | 'Under Review' | 'Completed';
  subtasks: { id: string; title: string; completed: boolean }[];
  progress: number;
  attachments: string[];
  comments: { id: string; author: string; text: string; timestamp: string }[];
}

export interface CapitalAsset {
  id: string;
  name: string;
  type: 'Laptop' | 'Desktop' | 'Mobile' | 'Furniture' | 'Vehicle' | 'Medical Equipment' | 'Machinery' | 'Printer' | 'Barcode Scanner';
  serialNumber: string;
  purchaseDate: string;
  purchaseCost: number;
  warrantyExpiry: string;
  amcExpiry: string;
  currentOwnerId?: string;
  currentOwnerName?: string;
  location: string;
  condition: 'Excellent' | 'Good' | 'Needs Repair' | 'Critical' | 'Disposed';
  depreciationRate: number; // as % per year
  maintenanceSchedule: 'Monthly' | 'Quarterly' | 'Semi-Annually' | 'Annually';
  maintenanceHistory: { id: string; date: string; cost: number; serviceDetails: string; technician: string }[];
}

export interface EnterpriseVehicle {
  id: string;
  name: string;
  regNumber: string;
  type: 'Mini Cargo Van' | 'Delivery Truck' | 'Forklift' | 'Executive Car';
  driverName: string;
  insuranceExpiry: string;
  condition: 'Excellent' | 'Fair' | 'Maintenance Required';
  currentLocation: string;
  fuelLogs: { id: string; date: string; odometer: number; litres: number; amount: number }[];
  trips: { id: string; date: string; route: string; distance: number; driver: string; status: 'Completed' | 'In Progress' | 'Scheduled' }[];
  serviceSchedule: string;
}

export interface VendorQuote {
  id: string;
  vendorId: string;
  vendorName: string;
  productId: string;
  productName: string;
  priceQuoted: number;
  deliveryDays: number;
  warrantyMonths: number;
  rating: number; // 1-5 rating of vendor
  status: 'Pending' | 'Accepted' | 'Rejected';
}

export interface ApprovalItem {
  id: string;
  type: 'Purchase Order' | 'Leave Request' | 'Stock Adjustment' | 'Asset Assignment' | 'Expense Claim' | 'Vendor Approval' | 'Employee Onboarding';
  title: string;
  requester: string;
  date: string;
  details: string;
  amount?: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  referenceId: string;
  comment?: string;
}

export interface AIIntelligenceItem {
  id: string;
  module: 'HR' | 'Asset' | 'Procurement';
  title: string;
  description: string;
  impact: string;
  recommendation: string;
  expectedIncrease: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Scheduled';
  details?: string;
}

interface HrAssetContextType {
  employees: Employee[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  shifts: ShiftRoster[];
  documents: EmployeeDocument[];
  reviews: PerformanceReview[];
  tasks: HrTask[];
  assets: CapitalAsset[];
  vehicles: EnterpriseVehicle[];
  quotes: VendorQuote[];
  approvals: ApprovalItem[];
  aiInsights: AIIntelligenceItem[];
  
  // Handlers
  addEmployee: (emp: Omit<Employee, 'id' | 'employeeId' | 'attendanceRate' | 'performanceScore'>) => void;
  updateEmployee: (id: string, emp: Partial<Employee>) => void;
  archiveEmployee: (id: string) => void;
  transferEmployeeDept: (id: string, newDept: string, newRole: string) => void;
  
  // Attendance actions
  checkInEmployee: (employeeId: string, lat?: number, lng?: number, method?: 'Biometric' | 'QR' | 'Geo-location') => void;
  checkOutEmployee: (employeeId: string) => void;
  syncBiometrics: () => void;
  
  // Leave actions
  applyLeave: (leave: Omit<LeaveRequest, 'id' | 'status' | 'dateApplied' | 'employeeName' | 'department'>) => void;
  approveLeave: (id: string, comment?: string) => void;
  rejectLeave: (id: string, comment?: string) => void;
  
  // Tasks actions
  addTask: (task: Omit<HrTask, 'id' | 'progress' | 'comments'>) => void;
  updateTaskStatus: (id: string, status: HrTask['status']) => void;
  addCommentToTask: (taskId: string, comment: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  
  // Asset actions
  addAsset: (asset: Omit<CapitalAsset, 'id' | 'maintenanceHistory'>) => void;
  assignAsset: (assetId: string, employeeId: string) => void;
  releaseAsset: (assetId: string) => void;
  updateAssetCondition: (assetId: string, cond: CapitalAsset['condition']) => void;
  triggerAssetMaintenance: (assetId: string, cost: number, details: string, tech: string) => void;
  
  // Vehicle actions
  addFuelLog: (vehicleId: string, odometer: number, litres: number, amount: number) => void;
  addVehicleTrip: (vehicleId: string, route: string, distance: number, status: 'Completed' | 'In Progress' | 'Scheduled') => void;
  updateVehicleStatus: (vehicleId: string, cond: EnterpriseVehicle['condition'], driver?: string) => void;
  
  // Procurement actions
  addVendorQuote: (quote: Omit<VendorQuote, 'id' | 'status'>) => void;
  acceptQuote: (quoteId: string) => void;
  rejectQuote: (quoteId: string) => void;
  
  // Approval actions
  approveItem: (id: string, comment?: string) => void;
  rejectItem: (id: string, comment?: string) => void;
  modifyApprovalItem: (id: string, details: string, amount?: number) => void;
  escalateApprovalItem: (id: string) => void;
  
  // AI interactions
  approveInsight: (id: string) => void;
  rejectInsight: (id: string) => void;
  scheduleInsight: (id: string) => void;
}

const HrAssetContext = createContext<HrAssetContextType | undefined>(undefined);

export const HrAssetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();
  const { addAuditLog } = useApp();

  // 1. Initial 50 Employees (mapped with complete fields)
  const [employees, setEmployees] = useState<Employee[]>(() => {
    return Array.from({ length: 50 }).map((_, i) => {
      const deptList = [
        'Logistics & Dispatch', 'Finance & Billing', 'Procurement & Supply Chain',
        'Warehouse Operations', 'Human Resources', 'Sales & Accounts',
        'Tech & IT', 'Quality Assurance', 'Legal & Compliance', 'Administration'
      ];
      const department = deptList[i % deptList.length];
      const roles: Record<string, string[]> = {
        'Logistics & Dispatch': ['Dispatch Officer', 'Fleet Supervisor', 'Delivery Captain'],
        'Finance & Billing': ['Senior Accountant', 'GST Auditor', 'Billing Executive'],
        'Procurement & Supply Chain': ['Procurement Manager', 'Vendor Specialist', 'Supply Analyst'],
        'Warehouse Operations': ['Warehouse Manager', 'Forklift Operator', 'Inventory Loader'],
        'Human Resources': ['HR Generalist', 'Recruitment Specialist', 'HR Executive'],
        'Sales & Accounts': ['Account Executive', 'Sales Consultant', 'Business Rep'],
        'Tech & IT': ['System Administrator', 'IT Support Specialist', 'ERP Tech Coordinator'],
        'Quality Assurance': ['Compliance Officer', 'QA Inspector', 'Audit Executive'],
        'Legal & Compliance': ['Legal Advisor', 'Contract Analyst'],
        'Administration': ['Office Manager', 'Receptionist', 'Facilities Supervisor']
      };
      const deptRoles = roles[department] || ['Executive'];
      const designation = deptRoles[i % deptRoles.length];
      
      const salaryBands = {
        'Band A': 85000 + (i % 3) * 15000,
        'Band B': 55000 + (i % 3) * 8000,
        'Band C': 35000 + (i % 3) * 5000,
        'Band D': 22000 + (i % 3) * 3000
      };
      const bandKeys: ('Band A' | 'Band B' | 'Band C' | 'Band D')[] = ['Band A', 'Band B', 'Band C', 'Band D'];
      const salaryBand = bandKeys[i % 4];
      const salary = salaryBands[salaryBand];
      
      const skillSets: Record<string, string[]> = {
        'Logistics & Dispatch': ['Route Optimization', 'Fleet Tracking', 'Transit Documentation'],
        'Finance & Billing': ['GST Filing', 'Tally ERP', 'Tax Auditing', 'Excel Macro'],
        'Procurement & Supply Chain': ['Negotiation', 'Vendor Sourcing', 'E-Procurement'],
        'Warehouse Operations': ['Forklift Handling', 'Inwarding', 'RF Scanning', 'FIFO Management'],
        'Human Resources': ['Talent Acquisition', 'Payroll processing', 'HR Policies'],
        'Sales & Accounts': ['CRM Logging', 'Enterprise B2B', 'Negotiation', 'Cold outreach'],
        'Tech & IT': ['Linux Admin', 'Drizzle SQL', 'Vite Config', 'Active Directory'],
        'Quality Assurance': ['FMCG Standard Certification', 'ISO 9001 Protocols', 'Audit trail'],
        'Legal & Compliance': ['Contract Drafting', 'M&A Frameworks', 'Statutory Filings'],
        'Administration': ['Facility Maintenance', 'Asset Allocations', 'Vendor liaison']
      };

      const certSets: Record<string, string[]> = {
        'Logistics & Dispatch': ['Certified Supply Chain Professional (CSCP)'],
        'Finance & Billing': ['CA Intermediate', 'GST Practitioner Certification'],
        'Procurement & Supply Chain': ['Sourcing Specialist Certification'],
        'Warehouse Operations': ['Heavy Machinery Operator License', 'OSHA Safety'],
        'Human Resources': ['SHRM-CP', 'Strategic HR Executive'],
        'Sales & Accounts': ['Strategic Account Management Program'],
        'Tech & IT': ['CompTIA Security+', 'Vite/React Engineering Cert'],
        'Quality Assurance': ['Six Sigma Green Belt', 'ISO Internal Auditor'],
        'Legal & Compliance': ['Bar Council of Maharashtra Enrollment'],
        'Administration': ['Corporate Secretary Associate']
      };

      const firstNames = [
        'Arjun', 'Divya', 'Rajesh', 'Sanjay', 'Pritha', 'Anjali', 'Amit', 'Kiran', 'Neha', 'Srinivas',
        'Vijay', 'Jyoti', 'Manpreet', 'Harish', 'Babu', 'Ranganathan', 'Deepika', 'Sunil', 'Pankaj', 'Rohan',
        'Swati', 'Pooja', 'Vikram', 'Meera', 'Aditya', 'Gaurav', 'Shreya', 'Abhishek', 'Ritu', 'Ketan'
      ];
      const lastNames = [
        'Nair', 'Patel', 'Kulkarni', 'Dutt', 'Sen', 'Rao', 'Mishra', 'Bedi', 'Sharma', 'Murthy',
        'Kumar', 'Basu', 'Singh', 'Rawat', 'Lal', 'Pillai', 'Padukone', 'Gavaskar', 'Deshmukh', 'Mehta',
        'Joshi', 'Chawla', 'Gupta', 'Iyer', 'Reddy', 'Pande', 'Verma', 'Sinha', 'Choudhury', 'Bhasin'
      ];

      const birthdayMonth = String(1 + (i % 12)).padStart(2, '0');
      const birthdayDay = String(1 + (i % 28)).padStart(2, '0');
      const joiningYear = 2020 + (i % 6);
      const joiningMonth = String(1 + (i % 12)).padStart(2, '0');
      const joiningDay = String(1 + (i % 28)).padStart(2, '0');

      return {
        id: `emp-${i + 1}`,
        employeeId: `EMP-${joiningYear}-${String(i + 1).padStart(3, '0')}`,
        name: `${firstNames[i % firstNames.length]} ${lastNames[i % lastNames.length]}`,
        photo: `https://images.unsplash.com/photo-${1500000000000 + i * 1000000}?auto=format&fit=crop&q=80&w=120&h=120`,
        department,
        designation,
        email: `${firstNames[i % firstNames.length].toLowerCase()}.${lastNames[i % lastNames.length].toLowerCase()}@bharaterp.co.in`,
        phone: `+91 98${Array.from({ length: 8 }, () => Math.floor(Math.random() * 10)).join('')}`,
        emergencyContact: `+91 97${Array.from({ length: 8 }, () => Math.floor(Math.random() * 10)).join('')}`,
        joiningDate: `${joiningYear}-${joiningMonth}-${joiningDay}`,
        employmentType: i % 12 === 0 ? 'Contract' : i % 15 === 0 ? 'Intern' : 'Full-Time',
        salaryBand,
        salary,
        reportingManager: i % 8 === 0 ? 'Manoj Bajpayee (C-Suite)' : 'Venkatesh Prasad',
        skills: skillSets[department] || ['Office Productivity'],
        certifications: certSets[department] || [],
        experience: 2 + (i % 10),
        status: i % 16 === 0 ? 'On Leave' : 'Active',
        attendanceRate: Number((91 + (i % 9) * 1).toFixed(1)),
        performanceScore: 72 + (i % 27),
        birthday: `${birthdayMonth}-${birthdayDay}`,
        anniversary: `${joiningYear}-${joiningMonth}-${joiningDay}`
      };
    });
  });

  // 2. Attendance History
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => {
    // Generate attendance logs for past 3 days for all employees
    const records: AttendanceRecord[] = [];
    const dates = ['2026-07-03', '2026-07-04', '2026-07-05'];
    
    dates.forEach((date) => {
      employees.forEach((emp, index) => {
        const isAbsent = (index % 17 === 0 && date === '2026-07-04') || (index % 21 === 0 && date === '2026-07-05');
        const isLate = index % 7 === 0 && !isAbsent;
        
        let status: 'Present' | 'Absent' | 'Late' | 'Half Day' = 'Present';
        let checkIn = '08:52 AM';
        let checkOut = '05:30 PM';
        let latenessMins = 0;
        let overtimeHours = index % 11 === 0 ? 1.5 : 0;

        if (isAbsent) {
          status = 'Absent';
          checkIn = '---';
          checkOut = '---';
          overtimeHours = 0;
        } else if (isLate) {
          status = 'Late';
          checkIn = '09:22 AM';
          latenessMins = 22;
        }

        records.push({
          id: `ATT-${date}-${emp.id}`,
          employeeId: emp.id,
          employeeName: emp.name,
          department: emp.department,
          date,
          checkIn,
          checkOut,
          status,
          overtimeHours,
          latenessMins,
          location: index % 3 === 0 ? 'Mumbai Logistics HQ' : 'Fulfillment Hub C',
          qrVerified: index % 2 === 0
        });
      });
    });

    return records;
  });

  // 3. Shift Scheduling roster
  const [shifts, setShifts] = useState<ShiftRoster[]>(() => {
    const dates = ['2026-07-05', '2026-07-06', '2026-07-07'];
    const rosters: ShiftRoster[] = [];
    dates.forEach((date) => {
      employees.forEach((emp, idx) => {
        const shiftType: ShiftRoster['shift'] = 
          idx % 5 === 0 ? 'Weekly Off' :
          idx % 4 === 0 ? 'Evening (14:00 - 22:00)' :
          idx % 7 === 0 ? 'Night (22:00 - 06:00)' :
          'Morning (06:00 - 14:00)';

        rosters.push({
          id: `SFT-${date}-${emp.id}`,
          employeeId: emp.id,
          employeeName: emp.name,
          department: emp.department,
          date,
          shift: shiftType
        });
      });
    });
    return rosters;
  });

  // 4. Leaves Applications
  const [leaves, setLeaves] = useState<LeaveRequest[]>([
    { id: 'LR-201', employeeId: 'emp-5', employeeName: 'Pritha Sen', department: 'Human Resources', type: 'Casual Leave', startDate: '2026-07-04', endDate: '2026-07-06', reason: 'Family engagement in Pune', status: 'Approved', dateApplied: '2026-07-01' },
    { id: 'LR-202', employeeId: 'emp-12', employeeName: 'Jyoti Basu', department: 'Sales & Accounts', type: 'Sick Leave', startDate: '2026-07-05', endDate: '2026-07-07', reason: 'High fever and viral fatigue', status: 'Pending', dateApplied: '2026-07-04' },
    { id: 'LR-203', employeeId: 'emp-17', employeeName: 'Deepika Padukone', department: 'Logistics & Dispatch', type: 'Earned Leave', startDate: '2026-07-10', endDate: '2026-07-15', reason: 'Annual regional relocation', status: 'Pending', dateApplied: '2026-07-04' },
    { id: 'LR-204', employeeId: 'emp-3', employeeName: 'Rajesh Kulkarni', department: 'Finance & Billing', type: 'Emergency Leave', startDate: '2026-07-01', endDate: '2026-07-02', reason: 'Medical contingency at home', status: 'Approved', dateApplied: '2026-06-30' }
  ]);

  // 5. Employee Documents
  const [documents, setDocuments] = useState<EmployeeDocument[]>(() => {
    return employees.slice(0, 15).map((emp, i) => ({
      id: `DOC-${1000 + i}`,
      employeeId: emp.id,
      name: i % 2 === 0 ? 'Aadhaar Card' : 'PAN Card',
      type: i % 2 === 0 ? 'Aadhaar Card' : 'PAN Card',
      uploadedAt: emp.joiningDate,
      status: 'Verified',
      fileSize: '1.4 MB'
    }));
  });

  // 6. Performance Reviews
  const [reviews, setReviews] = useState<PerformanceReview[]>([
    { id: 'REV-301', employeeId: 'emp-1', employeeName: 'Arjun Nair', reviewerName: 'Manoj Bajpayee', reviewDate: '2026-06-25', cycle: 'H1 2026', rating: 4, achievements: 'Exceeded dispatch targets by 15%', goals: 'Build fully automated delivery tracker', status: 'Submitted' },
    { id: 'REV-302', employeeId: 'emp-2', employeeName: 'Divya Patel', reviewerName: 'Venkatesh Prasad', reviewDate: '2026-06-28', cycle: 'H1 2026', rating: 5, achievements: 'Balanced audit reports with zero discrepancies', goals: 'Establish real-time GSTR sync logs', status: 'Submitted' }
  ]);

  // 7. Tasks System
  const [tasks, setTasks] = useState<HrTask[]>([
    { id: 'TSK-501', title: 'Audit Q1 GST Compliance Files', description: 'Cross-reference sales ledger SGST and CGST totals with GSTR-2B inward supplies to verify input credit matching.', assignedToId: 'emp-2', assignedToName: 'Divya Patel', priority: 'High', deadline: '2026-07-10', status: 'In Progress', subtasks: [{ id: 's1', title: 'Compile Sales CGST Register', completed: true }, { id: 's2', title: 'Compare GSTR-2B credits', completed: false }], progress: 50, attachments: ['GSTR_Match_v1.xlsx'], comments: [{ id: 'c1', author: 'Sandeep Sharma', text: 'Ensure the 18% IGST interstate logs are matching as well.', timestamp: '2026-07-04T10:30:00Z' }] },
    { id: 'TSK-502', title: 'Restock Chennai Port Depot Bins', description: 'Coordinate dispatch of 500 boxes of packaging materials and FMCG food items to Chennai export node.', assignedToId: 'emp-1', assignedToName: 'Arjun Nair', priority: 'Critical', deadline: '2026-07-06', status: 'To Do', subtasks: [{ id: 'sa', title: 'Issue dispatch slips', completed: false }, { id: 'sb', title: 'Allocate transit vehicle', completed: false }], progress: 0, attachments: [], comments: [] },
    { id: 'TSK-503', title: 'Conduct Fire Safety Training', description: 'Schedule standard mock safety audit for Mumbai GIDC Shed 2 operators.', assignedToId: 'emp-4', assignedToName: 'Sanjay Dutt', priority: 'Medium', deadline: '2026-07-15', status: 'To Do', subtasks: [], progress: 0, attachments: [], comments: [] }
  ]);

  // 8. Capital Assets Inventory (200 records scaled)
  const [assets, setAssets] = useState<CapitalAsset[]>(() => {
    const assetTypes: CapitalAsset['type'][] = ['Laptop', 'Desktop', 'Mobile', 'Furniture', 'Vehicle', 'Machinery', 'Printer', 'Barcode Scanner'];
    const brands = ['Dell Latitude', 'Lenovo ThinkPad', 'iPhone 13 Enterprise', 'Godrej Ergo-Chair', 'Tata Ace Delivery Van', 'Voltas Forklift Machine', 'Zebra thermal label', 'Honeywell 1D Scanner'];
    
    return Array.from({ length: 200 }).map((_, i) => {
      const typeIdx = i % assetTypes.length;
      const type = assetTypes[typeIdx];
      const name = brands[typeIdx] + ` #${1000 + i}`;
      const serialNumber = `SN-${type.substring(0, 3).toUpperCase()}-${45000 + i * 27}`;
      
      const purchaseYear = 2022 + (i % 4);
      const purchaseDate = `${purchaseYear}-${String(1 + (i % 12)).padStart(2, '0')}-${String(1 + (i % 28)).padStart(2, '0')}`;
      const cost = 12000 + (i % 15) * 6500 + (type === 'Vehicle' ? 450000 : type === 'Machinery' ? 250000 : 0);
      
      // Ownership
      const empOwner = employees[i % employees.length];
      const currentOwnerId = i % 3 !== 0 ? empOwner.id : undefined;
      const currentOwnerName = i % 3 !== 0 ? empOwner.name : undefined;

      const conditionList: CapitalAsset['condition'][] = ['Excellent', 'Good', 'Excellent', 'Needs Repair', 'Good'];
      const condition = conditionList[i % conditionList.length];

      return {
        id: `AST-${1000 + i}`,
        name,
        type,
        serialNumber,
        purchaseDate,
        purchaseCost: cost,
        warrantyExpiry: `${purchaseYear + 3}-12-31`,
        amcExpiry: `${purchaseYear + 1}-06-30`,
        currentOwnerId,
        currentOwnerName,
        location: i % 2 === 0 ? 'Mumbai Headquarters' : 'Chennai Distribution Hub',
        condition,
        depreciationRate: type === 'Laptop' || type === 'Mobile' ? 20 : type === 'Vehicle' ? 15 : 10,
        maintenanceSchedule: type === 'Machinery' || type === 'Vehicle' ? 'Monthly' : 'Quarterly',
        maintenanceHistory: i % 4 === 0 ? [{ id: `MNT-${i}`, date: '2026-05-12', cost: 1450, serviceDetails: 'General diagnostics and part lubrication', technician: 'Balaji Servicers' }] : []
      };
    });
  });

  // 9. Vehicles (30 realistic fleet records)
  const [vehicles, setVehicles] = useState<EnterpriseVehicle[]>(() => {
    const states = ['MH', 'DL', 'KA', 'TN', 'GJ'];
    const types: EnterpriseVehicle['type'][] = ['Mini Cargo Van', 'Delivery Truck', 'Forklift', 'Executive Car'];
    const brandNames = ['Tata Ace Gold', 'Mahindra Bolero Pickup', 'Toyota Fortuner C-Suite', 'Eicher Pro Cargo Truck'];
    
    return Array.from({ length: 30 }).map((_, i) => {
      const typeIdx = i % types.length;
      const state = states[i % states.length];
      const regNumber = `${state}-${String(12 + (i % 44)).padStart(2, '0')}-${state === 'MH' ? 'PQ' : 'AB'}-${3400 + i}`;
      const type = types[typeIdx];
      const name = brandNames[typeIdx] + ` (Fleet Node #${i + 1})`;
      
      const driver = employees.find((e) => e.department === 'Logistics & Dispatch' && e.id !== `emp-${i}`)?.name || 'Ram Singh';

      return {
        id: `VEH-${100 + i}`,
        name,
        regNumber,
        type,
        driverName: driver,
        insuranceExpiry: `2027-02-${String(1 + (i % 28)).padStart(2, '0')}`,
        condition: i % 10 === 0 ? 'Maintenance Required' : 'Excellent',
        currentLocation: i % 3 === 0 ? 'Mumbai Logistics Hub' : 'Delhi Fulfillment Yard',
        fuelLogs: [
          { id: `FL-${i}-1`, date: '2026-07-01', odometer: 24500 + i * 200, litres: 35, amount: 3350 },
          { id: `FL-${i}-2`, date: '2026-07-04', odometer: 24850 + i * 200, litres: 38, amount: 3610 }
        ],
        trips: [
          { id: `TRP-${i}-1`, date: '2026-07-03', route: 'Mumbai Warehouse to GIDC Hub', distance: 120, driver, status: 'Completed' },
          { id: `TRP-${i}-2`, date: '2026-07-05', route: 'Local dispatch terminal loop', distance: 45, driver, status: 'In Progress' }
        ],
        serviceSchedule: 'Monthly Periodic Tuning'
      };
    });
  });

  // 10. Vendor Quotation comparisons
  const [quotes, setQuotes] = useState<VendorQuote[]>([
    { id: 'QT-601', vendorId: 'sup-1', vendorName: 'Bharat Industrial Supplier 01 Ltd', productId: 'prod-1', productName: 'Maggi 2-Min Masala Noodles - Batch 001', priceQuoted: 105, deliveryDays: 3, warrantyMonths: 12, rating: 4.5, status: 'Pending' },
    { id: 'QT-602', vendorId: 'sup-2', vendorName: 'Bharat Industrial Supplier 02 Ltd', productId: 'prod-1', productName: 'Maggi 2-Min Masala Noodles - Batch 001', priceQuoted: 98, deliveryDays: 5, warrantyMonths: 12, rating: 3.8, status: 'Pending' },
    { id: 'QT-603', vendorId: 'sup-3', vendorName: 'Bharat Industrial Supplier 03 Ltd', productId: 'prod-1', productName: 'Maggi 2-Min Masala Noodles - Batch 001', priceQuoted: 112, deliveryDays: 2, warrantyMonths: 18, rating: 4.8, status: 'Pending' }
  ]);

  // 11. Centralized Approval center items
  const [approvals, setApprovals] = useState<ApprovalItem[]>([
    { id: 'APP-701', type: 'Leave Request', title: 'Medical Sick Leave - 3 Days', requester: 'Jyoti Basu (Sales & Accounts)', date: '2026-07-04', details: 'Fever and viral cold. Certificate attached.', status: 'Pending', referenceId: 'LR-202' },
    { id: 'APP-702', type: 'Purchase Order', title: 'Restock Procurement PO-2026-101', requester: 'Venkatesh Prasad (Procurement)', date: '2026-07-03', details: 'Base Value: ₹1,45,000 + 18% GST. Restock food items.', amount: 145000, status: 'Pending', referenceId: 'PO-2026-101' },
    { id: 'APP-703', type: 'Asset Assignment', title: 'Assign Dell Latitude AST-1002', requester: 'Abhishek Iyer (Tech & IT)', date: '2026-07-05', details: 'Assign asset to Swati Joshi (emp-21) on onboarding.', status: 'Pending', referenceId: 'AST-1002' },
    { id: 'APP-704', type: 'Stock Adjustment', title: 'Damaged Food Stock Manual Write-off', requester: 'Ramesh Kurup (Warehouse)', date: '2026-07-04', details: 'Dispose 45 units of expired snacks.', status: 'Pending', referenceId: 'ADJ-904' }
  ]);

  // 12. AI HR, Asset, and Procurement Intelligence Insights
  const [aiInsights, setAiInsights] = useState<AIIntelligenceItem[]>([
    {
      id: 'AI-801',
      module: 'HR',
      title: 'Sales Department Workload Escalation Alert',
      description: 'Active ticket volumes and sales pipeline orders increased by 32% over the last 30 days. Current executive stress factors are rising.',
      recommendation: 'Recruit two additional Sales Executives to share corporate outbound allocations.',
      impact: 'Avoid staff attrition and secure high-value lead conversions.',
      expectedIncrease: '14%',
      status: 'Pending',
      details: 'A detailed breakdown shows each executive handles 24 active corporate clients, 40% above the recommended benchmark of 17.'
    },
    {
      id: 'AI-802',
      module: 'Asset',
      title: 'Heavy Machinery Predictive Lubrication Alert',
      description: 'Sector 4 Forklift (#AST-1004) has logged 185 operating hours since its last preventative tune-up. Motor friction is pacing slightly high.',
      recommendation: 'Schedule rapid lubrication and filters replacement immediately.',
      impact: 'Saves ₹24,000 in heavy motor overhauls by preventing premature mechanical wear.',
      expectedIncrease: '22% Lifespan',
      status: 'Pending',
      details: 'Vibration telemetry registers a 7% deviation from baseline. Early interventions keep replacement cycles long.'
    },
    {
      id: 'AI-803',
      module: 'Procurement',
      title: 'Supplier Price Hike and Alternative Sourcing recommendation',
      description: 'Bharat Supplier 02 has flagged a 12% price increase on packing polymers. Alternative contract is available with Supplier 04.',
      recommendation: 'Switch polymer POs to Bharat Supplier 04 for next procurement cycle.',
      impact: 'Reduces polymer procurement expenses by 8% with identical HSN technical specs.',
      expectedIncrease: '₹34,500 Saved',
      status: 'Pending',
      details: 'A comparative quotation analysis mapping shows Supplier 04 maintains a 94.2% delivery rating, well within SLA standards.'
    }
  ]);

  // ==========================================
  // ACTIONS / HANDLERS IMPLEMENTATION
  // ==========================================

  const addEmployee = (emp: Omit<Employee, 'id' | 'employeeId' | 'attendanceRate' | 'performanceScore'>) => {
    const id = `emp-${employees.length + 1}`;
    const employeeId = `EMP-2026-${String(employees.length + 1).padStart(3, '0')}`;
    const newEmp: Employee = {
      ...emp,
      id,
      employeeId,
      attendanceRate: 100,
      performanceScore: 80
    };
    setEmployees((prev) => [...prev, newEmp]);
    addAuditLog('Add Employee', `New employee ${emp.name} added under designation ${emp.designation} in ${emp.department}.`, 'low');
    showToast('Employee Registered', `Staff card compiled under ID: ${employeeId}`, 'success');
  };

  const updateEmployee = (id: string, emp: Partial<Employee>) => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, ...emp } as Employee : e)));
    const target = employees.find((e) => e.id === id);
    addAuditLog('Update Employee', `Employee details modified for ${target?.name || id}.`, 'low');
    showToast('Staff Updated', 'Employee details written successfully.', 'success');
  };

  const archiveEmployee = (id: string) => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, status: 'Suspended' } as Employee : e)));
    const target = employees.find((e) => e.id === id);
    addAuditLog('Archive Employee', `Archived staff card for ${target?.name || id}.`, 'medium');
    showToast('Employee Suspended', 'Staff status flagged as Suspended.', 'warning');
  };

  const transferEmployeeDept = (id: string, newDept: string, newRole: string) => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, department: newDept, designation: newRole } as Employee : e)));
    const target = employees.find((e) => e.id === id);
    addAuditLog('Employee Transfer', `Transferred ${target?.name} to department ${newDept} as ${newRole}.`, 'medium');
    showToast('Department Transferred', `${target?.name} assigned to ${newDept}`, 'info');
  };

  const checkInEmployee = (employeeId: string, lat?: number, lng?: number, method: 'Biometric' | 'QR' | 'Geo-location' = 'QR') => {
    const emp = employees.find((e) => e.id === employeeId);
    if (!emp) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const isLate = new Date().getHours() >= 9; // Late if checked in after 9 AM
    const checkInTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const newRecord: AttendanceRecord = {
      id: `ATT-${todayStr}-${employeeId}`,
      employeeId,
      employeeName: emp.name,
      department: emp.department,
      date: todayStr,
      checkIn: checkInTime,
      checkOut: '---',
      status: isLate ? 'Late' : 'Present',
      overtimeHours: 0,
      latenessMins: isLate ? 30 : 0,
      location: `Authorized Node (${method})`,
      qrVerified: method === 'QR',
      latitude: lat || 19.076,
      longitude: lng || 72.877
    };

    setAttendance((prev) => [newRecord, ...prev.filter((r) => !(r.date === todayStr && r.employeeId === employeeId))]);
    addAuditLog('Check In', `${emp.name} checked in via ${method} at ${checkInTime}.`, 'low');
    showToast('Check-In Logged', `${emp.name} is marked as ${isLate ? 'Late' : 'Present'}`, 'success');
  };

  const checkOutEmployee = (employeeId: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const checkOutTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    setAttendance((prev) =>
      prev.map((r) =>
        r.date === todayStr && r.employeeId === employeeId ? { ...r, checkOut: checkOutTime } : r
      )
    );
    const emp = employees.find((e) => e.id === employeeId);
    addAuditLog('Check Out', `${emp?.name || employeeId} checked out at ${checkOutTime}.`, 'low');
    showToast('Check-Out Logged', 'Checkout timestamp recorded.', 'info');
  };

  const syncBiometrics = () => {
    showToast('Syncing Biometrics...', 'Polling hardware check-in queues from GIDC hub terminal logs.', 'info');
    setTimeout(() => {
      // Pick a random employee who is not checked in and check them in
      const checkedInIds = attendance.filter((r) => r.date === '2026-07-05').map((r) => r.employeeId);
      const absentEmps = employees.filter((e) => !checkedInIds.includes(e.id) && e.status === 'Active');
      
      if (absentEmps.length > 0) {
        const selected = absentEmps[Math.floor(Math.random() * absentEmps.length)];
        checkInEmployee(selected.id, 19.112, 72.865, 'Biometric');
      } else {
        showToast('All Staff Synced', 'Biometric log matches existing database records.', 'success');
      }
    }, 800);
  };

  const applyLeave = (leave: Omit<LeaveRequest, 'id' | 'status' | 'dateApplied' | 'employeeName' | 'department'>) => {
    const emp = employees.find((e) => e.id === leave.employeeId);
    if (!emp) return;

    const id = `LR-${leaves.length + 201}`;
    const newLeave: LeaveRequest = {
      ...leave,
      id,
      employeeName: emp.name,
      department: emp.department,
      status: 'Pending',
      dateApplied: new Date().toISOString().split('T')[0]
    };

    setLeaves((prev) => [newLeave, ...prev]);

    // Add to Approvals
    const newApproval: ApprovalItem = {
      id: `APP-L-${id}`,
      type: 'Leave Request',
      title: `${leave.type} - ${leave.startDate} to ${leave.endDate}`,
      requester: `${emp.name} (${emp.department})`,
      date: new Date().toISOString().split('T')[0],
      details: leave.reason,
      status: 'Pending',
      referenceId: id
    };
    setApprovals((prev) => [newApproval, ...prev]);

    addAuditLog('Apply Leave', `${emp.name} submitted a ${leave.type} request.`, 'low');
    showToast('Leave Applied', 'Your request has been routed to the CFO/HR Approval Center.', 'success');
  };

  const approveLeave = (id: string, comment?: string) => {
    setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status: 'Approved' } as LeaveRequest : l)));
    // Resolve in approvals
    setApprovals((prev) => prev.map((app) => (app.referenceId === id ? { ...app, status: 'Approved', comment } as ApprovalItem : app)));
    
    const leave = leaves.find((l) => l.id === id);
    if (leave) {
      setEmployees((prev) => prev.map((e) => e.id === leave.employeeId ? { ...e, status: 'On Leave' } as Employee : e));
      addAuditLog('Approve Leave', `Approved leave LR-${id} for ${leave.employeeName}.`, 'medium');
      showToast('Leave Approved', `${leave.employeeName} is now flagged as On Leave.`, 'success');
    }
  };

  const rejectLeave = (id: string, comment?: string) => {
    setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status: 'Rejected' } as LeaveRequest : l)));
    setApprovals((prev) => prev.map((app) => (app.referenceId === id ? { ...app, status: 'Rejected', comment } as ApprovalItem : app)));
    
    const leave = leaves.find((l) => l.id === id);
    if (leave) {
      addAuditLog('Reject Leave', `Rejected leave LR-${id} for ${leave.employeeName}.`, 'low');
      showToast('Leave Request Declined', `Declined leave for ${leave.employeeName}.`, 'warning');
    }
  };

  const addTask = (task: Omit<HrTask, 'id' | 'progress' | 'comments'>) => {
    const id = `TSK-${tasks.length + 501}`;
    const newTask: HrTask = {
      ...task,
      id,
      progress: 0,
      comments: []
    };
    setTasks((prev) => [...prev, newTask]);
    addAuditLog('Assign Task', `Task "${task.title}" assigned to ${task.assignedToName}.`, 'low');
    showToast('Internal Task Created', `Routed to queue for ${task.assignedToName}.`, 'success');
  };

  const updateTaskStatus = (id: string, status: HrTask['status']) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status, progress: status === 'Completed' ? 100 : t.progress } as HrTask : t)));
    showToast('Task Status Updated', `Status changed to ${status}`, 'info');
  };

  const addCommentToTask = (taskId: string, commentText: string) => {
    const newComment = {
      id: `CMT-${Date.now()}`,
      author: 'Current User (HQ Manager)',
      text: commentText,
      timestamp: new Date().toISOString()
    };
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, comments: [...t.comments, newComment] } : t))
    );
    showToast('Comment Posted', 'Comment appended to task workspace.', 'success');
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const updatedSubs = t.subtasks.map((s) => (s.id === subtaskId ? { ...s, completed: !s.completed } : s));
        const completedCount = updatedSubs.filter((s) => s.completed).length;
        const progress = Math.round((completedCount / updatedSubs.length) * 100);
        return {
          ...t,
          subtasks: updatedSubs,
          progress
        };
      })
    );
  };

  const addAsset = (asset: Omit<CapitalAsset, 'id' | 'maintenanceHistory'>) => {
    const id = `AST-${assets.length + 1001}`;
    const newAsset: CapitalAsset = {
      ...asset,
      id,
      maintenanceHistory: []
    };
    setAssets((prev) => [newAsset, ...prev]);
    addAuditLog('Add Asset', `Registered new capital asset: ${asset.name}.`, 'low');
    showToast('Asset Registered', `${asset.name} written to asset catalog.`, 'success');
  };

  const assignAsset = (assetId: string, employeeId: string) => {
    const emp = employees.find((e) => e.id === employeeId);
    if (!emp) return;

    setAssets((prev) =>
      prev.map((a) =>
        a.id === assetId ? { ...a, currentOwnerId: employeeId, currentOwnerName: emp.name } : a
      )
    );
    
    // Resolve in approvals
    setApprovals((prev) => prev.map((app) => app.referenceId === assetId ? { ...app, status: 'Approved' } : app));

    addAuditLog('Assign Asset', `Capital asset ${assetId} assigned to ${emp.name}.`, 'medium');
    showToast('Asset Assigned', `Possession records transferred to ${emp.name}`, 'success');
  };

  const releaseAsset = (assetId: string) => {
    setAssets((prev) =>
      prev.map((a) => {
        if (a.id === assetId) {
          const { currentOwnerId, currentOwnerName, ...rest } = a;
          return { ...rest, currentOwnerId: undefined, currentOwnerName: undefined } as CapitalAsset;
        }
        return a;
      })
    );
    showToast('Asset Released', 'Asset is now in unassigned stock.', 'info');
  };

  const updateAssetCondition = (assetId: string, cond: CapitalAsset['condition']) => {
    setAssets((prev) => prev.map((a) => (a.id === assetId ? { ...a, condition: cond } : a)));
    showToast('Condition Updated', `Asset condition marked as ${cond}`, 'info');
  };

  const triggerAssetMaintenance = (assetId: string, cost: number, details: string, tech: string) => {
    const record = {
      id: `MNT-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      cost,
      serviceDetails: details,
      technician: tech
    };

    setAssets((prev) =>
      prev.map((a) =>
        a.id === assetId
          ? {
              ...a,
              condition: 'Excellent',
              maintenanceHistory: [record, ...a.maintenanceHistory]
            }
          : a
      )
    );

    addAuditLog('Asset Maintenance', `Conducted AMC/Service repair for ${assetId} costing ₹${cost}.`, 'medium');
    showToast('Asset Repaired', 'Service record successfully locked into history.', 'success');
  };

  const addFuelLog = (vehicleId: string, odometer: number, litres: number, amount: number) => {
    const log = {
      id: `FL-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      odometer,
      litres,
      amount
    };

    setVehicles((prev) =>
      prev.map((v) => (v.id === vehicleId ? { ...v, fuelLogs: [log, ...v.fuelLogs] } : v))
    );
    showToast('Fuel Logged', `Recorded ₹${amount} for ${litres}L fuel inflow.`, 'success');
  };

  const addVehicleTrip = (vehicleId: string, route: string, distance: number, status: 'Completed' | 'In Progress' | 'Scheduled') => {
    const veh = vehicles.find((v) => v.id === vehicleId);
    if (!veh) return;

    const trip = {
      id: `TRP-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      route,
      distance,
      driver: veh.driverName,
      status
    };

    setVehicles((prev) =>
      prev.map((v) => (v.id === vehicleId ? { ...v, trips: [trip, ...v.trips] } : v))
    );
    showToast('Trip Added', `Route "${route}" logged successfully.`, 'info');
  };

  const updateVehicleStatus = (vehicleId: string, cond: EnterpriseVehicle['condition'], driver?: string) => {
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === vehicleId ? { ...v, condition: cond, driverName: driver || v.driverName } : v
      )
    );
    showToast('Vehicle Updated', 'Fleet condition indicators updated.', 'success');
  };

  const addVendorQuote = (quote: Omit<VendorQuote, 'id' | 'status'>) => {
    const id = `QT-${quotes.length + 601}`;
    setQuotes((prev) => [...prev, { ...quote, id, status: 'Pending' }]);
    showToast('Quotation Uploaded', `Vendor Quote submitted for ₹${quote.priceQuoted}`, 'success');
  };

  const acceptQuote = (quoteId: string) => {
    setQuotes((prev) => prev.map((q) => (q.id === quoteId ? { ...q, status: 'Accepted' } as VendorQuote : { ...q, status: 'Rejected' } as VendorQuote)));
    const selected = quotes.find((q) => q.id === quoteId);
    if (selected) {
      addAuditLog('Accept Quote', `Accepted vendor quotation from ${selected.vendorName} for product ${selected.productName}.`, 'medium');
      showToast('Quote Accepted', `Order routed to ${selected.vendorName}`, 'success');
    }
  };

  const rejectQuote = (quoteId: string) => {
    setQuotes((prev) => prev.map((q) => (q.id === quoteId ? { ...q, status: 'Rejected' } as VendorQuote : q)));
    showToast('Quote Declined', 'Quotation marked as Rejected.', 'warning');
  };

  const approveItem = (id: string, comment?: string) => {
    setApprovals((prev) => prev.map((app) => (app.id === id ? { ...app, status: 'Approved', comment } as ApprovalItem : app)));
    const item = approvals.find((a) => a.id === id);
    if (item) {
      addAuditLog('Action Approved', `Manager approved centralized item: ${item.title}.`, 'medium');
      showToast('Approved', `Resolved: ${item.title}`, 'success');

      // Hook back to specific contexts
      if (item.type === 'Leave Request') {
        approveLeave(item.referenceId, comment);
      } else if (item.type === 'Asset Assignment') {
        assignAsset(item.referenceId, 'emp-21'); // Assign to next onboarding employee
      }
    }
  };

  const rejectItem = (id: string, comment?: string) => {
    setApprovals((prev) => prev.map((app) => (app.id === id ? { ...app, status: 'Rejected', comment } as ApprovalItem : app)));
    const item = approvals.find((a) => a.id === id);
    if (item) {
      addAuditLog('Action Rejected', `Manager rejected centralized item: ${item.title}.`, 'medium');
      showToast('Rejected', `Declined: ${item.title}`, 'warning');

      if (item.type === 'Leave Request') {
        rejectLeave(item.referenceId, comment);
      }
    }
  };

  const modifyApprovalItem = (id: string, details: string, amount?: number) => {
    setApprovals((prev) =>
      prev.map((app) => (app.id === id ? { ...app, details, amount: amount || app.amount } : app))
    );
    showToast('Approval Item Modified', 'Details and values updated in the queue.', 'info');
  };

  const escalateApprovalItem = (id: string) => {
    showToast('Escalated', 'Item routed directly to Owner & CFO priority queues.', 'warning');
  };

  const approveInsight = (id: string) => {
    setAiInsights((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'Approved' } : i)));
    const target = aiInsights.find((i) => i.id === id);
    if (target) {
      if (target.module === 'HR') {
        // Mock add employee onboarding
        addEmployee({
          name: 'Sales Recruit A',
          photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
          department: 'Sales & Accounts',
          designation: 'Sales Executive',
          email: 'sales.recruit@bharaterp.co.in',
          phone: '+91 9500112233',
          emergencyContact: '+91 9500112244',
          joiningDate: new Date().toISOString().split('T')[0],
          employmentType: 'Full-Time',
          salaryBand: 'Band C',
          salary: 35000,
          reportingManager: 'Venkatesh Prasad',
          skills: ['Cold outreach', 'Outbound Sales'],
          certifications: [],
          experience: 1,
          status: 'Pending Onboarding',
          birthday: '05-12',
          anniversary: new Date().toISOString().split('T')[0]
        });
      } else if (target.module === 'Asset') {
        triggerAssetMaintenance('AST-1004', 4500, 'Predictive lubricant and filter overhaul', 'Caterpillar Engineer');
      } else if (target.module === 'Procurement') {
        acceptQuote('QT-602'); // Accept polymer quote
      }
      addAuditLog('AI Advisor Accepted', `Accepted advice: "${target.title}"`, 'medium');
      showToast('Insight Executed', `State synchronized: ${target.title}`, 'success');
    }
  };

  const rejectInsight = (id: string) => {
    setAiInsights((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'Rejected' } : i)));
    showToast('Insight Dismissed', 'Recommendation archived.', 'info');
  };

  const scheduleInsight = (id: string) => {
    setAiInsights((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'Scheduled' } : i)));
    showToast('Scheduled', 'Deferred to next operations sprint planning.', 'info');
  };

  return (
    <HrAssetContext.Provider
      value={{
        employees,
        attendance,
        leaves,
        shifts,
        documents,
        reviews,
        tasks,
        assets,
        vehicles,
        quotes,
        approvals,
        aiInsights,
        addEmployee,
        updateEmployee,
        archiveEmployee,
        transferEmployeeDept,
        checkInEmployee,
        checkOutEmployee,
        syncBiometrics,
        applyLeave,
        approveLeave,
        rejectLeave,
        addTask,
        updateTaskStatus,
        addCommentToTask,
        toggleSubtask,
        addAsset,
        assignAsset,
        releaseAsset,
        updateAssetCondition,
        triggerAssetMaintenance,
        addFuelLog,
        addVehicleTrip,
        updateVehicleStatus,
        addVendorQuote,
        acceptQuote,
        rejectQuote,
        approveItem,
        rejectItem,
        modifyApprovalItem,
        escalateApprovalItem,
        approveInsight,
        rejectInsight,
        scheduleInsight
      }}
    >
      {children}
    </HrAssetContext.Provider>
  );
};

export const useHrAsset = () => {
  const context = useContext(HrAssetContext);
  if (!context) {
    throw new Error('useHrAsset must be used within an HrAssetProvider');
  }
  return context;
};
