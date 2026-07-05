import React, { useState, useMemo } from 'react';
import { useHrAsset, Employee, CapitalAsset } from '../../context/HrAssetContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useToast } from '../ui/Toast';
import { 
  Search, Plus, Download, Upload, UserMinus, ShieldAlert, 
  MapPin, Phone, Mail, Award, Edit3, Trash2, ArrowUpDown, 
  CheckCircle2, AlertCircle, FileSpreadsheet, Send, FileText, Check, Printer
} from 'lucide-react';
import { motion } from 'motion/react';

export const EmployeeDirectory: React.FC = () => {
  const { 
    employees, 
    assets, 
    addEmployee, 
    updateEmployee, 
    archiveEmployee, 
    transferEmployeeDept, 
    assignAsset 
  } = useHrAsset();
  
  const { showToast } = useToast();

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [sortBy, setSortBy] = useState<'name' | 'id' | 'joiningDate'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Modals / Drawers States
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isAssetModalOpen, setIsAssetModalOpen] = useState(false);
  const [idCardEmployee, setIdCardEmployee] = useState<Employee | null>(null);

  // Form States
  const [addForm, setAddForm] = useState({
    name: '',
    department: 'Logistics & Dispatch',
    designation: 'Executive',
    email: '',
    phone: '',
    emergencyContact: '',
    joiningDate: new Date().toISOString().split('T')[0],
    employmentType: 'Full-Time' as 'Full-Time' | 'Part-Time' | 'Contract' | 'Intern',
    salaryBand: 'Band C' as 'Band A' | 'Band B' | 'Band C' | 'Band D',
    salary: 35000,
    reportingManager: 'Venkatesh Prasad',
    skills: '',
    certifications: '',
    experience: 3,
    status: 'Active' as 'Active' | 'On Leave' | 'Suspended' | 'Pending Onboarding',
    birthday: '01-01',
    anniversary: new Date().toISOString().split('T')[0]
  });

  const [editForm, setEditForm] = useState<Partial<Employee>>({});
  const [transferForm, setTransferForm] = useState({
    employeeId: '',
    newDept: 'Finance & Billing',
    newRole: 'Senior Executive'
  });
  const [assetForm, setAssetForm] = useState({
    employeeId: '',
    assetId: ''
  });

  const deptsList = [
    'Logistics & Dispatch', 'Finance & Billing', 'Procurement & Supply Chain',
    'Warehouse Operations', 'Human Resources', 'Sales & Accounts',
    'Tech & IT', 'Quality Assurance', 'Legal & Compliance', 'Administration'
  ];

  // Filter & Sort Logic
  const filteredEmployees = useMemo(() => {
    let result = employees.filter(emp => {
      const matchesSearch = 
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.designation.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDept = selectedDept === 'All' || emp.department === selectedDept;
      const matchesStatus = selectedStatus === 'All' || emp.status === selectedStatus;

      return matchesSearch && matchesDept && matchesStatus;
    });

    result.sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [employees, searchTerm, selectedDept, selectedStatus, sortBy, sortOrder]);

  const toggleSort = (field: 'name' | 'id' | 'joiningDate') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  // Actions
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.name || !addForm.email || !addForm.phone) {
      showToast('Error', 'Please fill in all critical contact fields.', 'error');
      return;
    }
    const skillsArr = addForm.skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
    const certArr = addForm.certifications.split(',').map(c => c.trim()).filter(c => c.length > 0);

    addEmployee({
      name: addForm.name,
      photo: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120&h=120`,
      department: addForm.department,
      designation: addForm.designation,
      email: addForm.email,
      phone: addForm.phone,
      emergencyContact: addForm.emergencyContact,
      joiningDate: addForm.joiningDate,
      employmentType: addForm.employmentType,
      salaryBand: addForm.salaryBand,
      salary: Number(addForm.salary),
      reportingManager: addForm.reportingManager,
      skills: skillsArr,
      certifications: certArr,
      experience: Number(addForm.experience),
      status: addForm.status,
      birthday: addForm.birthday,
      anniversary: addForm.anniversary
    });

    setIsAddModalOpen(false);
    // Reset Form
    setAddForm({
      name: '',
      department: 'Logistics & Dispatch',
      designation: 'Executive',
      email: '',
      phone: '',
      emergencyContact: '',
      joiningDate: new Date().toISOString().split('T')[0],
      employmentType: 'Full-Time',
      salaryBand: 'Band C',
      salary: 35000,
      reportingManager: 'Venkatesh Prasad',
      skills: '',
      certifications: '',
      experience: 3,
      status: 'Active',
      birthday: '01-01',
      anniversary: new Date().toISOString().split('T')[0]
    });
  };

  const handleEditOpen = (emp: Employee) => {
    setEditForm(emp);
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm.id) return;
    updateEmployee(editForm.id, editForm);
    setIsEditModalOpen(false);
  };

  const handleTransferOpen = (emp: Employee) => {
    setTransferForm({
      employeeId: emp.id,
      newDept: emp.department,
      newRole: emp.designation
    });
    setIsTransferModalOpen(true);
  };

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    transferEmployeeDept(transferForm.employeeId, transferForm.newDept, transferForm.newRole);
    setIsTransferModalOpen(false);
  };

  const handleAssetOpen = (emp: Employee) => {
    // find unassigned assets
    const unassigned = assets.filter(a => !a.currentOwnerId);
    setAssetForm({
      employeeId: emp.id,
      assetId: unassigned[0]?.id || ''
    });
    setIsAssetModalOpen(true);
  };

  const handleAssetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetForm.assetId) {
      showToast('No Assets Available', 'There are no unassigned capital assets left in the registry.', 'warning');
      return;
    }
    assignAsset(assetForm.assetId, assetForm.employeeId);
    setIsAssetModalOpen(false);
  };

  // Export to CSV
  const handleExportCSV = () => {
    const headers = 'ID,EmployeeID,Name,Email,Phone,Department,Designation,Salary,Status,JoiningDate\n';
    const rows = employees.map(e => 
      `"${e.id}","${e.employeeId}","${e.name}","${e.email}","${e.phone}","${e.department}","${e.designation}",${e.salary},"${e.status}","${e.joiningDate}"`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bharat_erp_employee_roster.csv';
    a.click();
    showToast('Export Completed', 'Roster sheet exported as CSV successfully.', 'success');
  };

  // CSV Import mock
  const handleImportCSV = () => {
    showToast('CSV Upload Polled', 'Opening system files parser.', 'info');
    setTimeout(() => {
      addEmployee({
        name: 'Bulk Imported Recruit MH',
        photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
        department: 'Warehouse Operations',
        designation: 'Inventory Lead',
        email: 'bulk.recruit@bharaterp.co.in',
        phone: '+91 9122334455',
        emergencyContact: '+91 9122334466',
        joiningDate: new Date().toISOString().split('T')[0],
        employmentType: 'Full-Time',
        salaryBand: 'Band B',
        salary: 62000,
        reportingManager: 'Ramesh Kurup',
        skills: ['WMS Logistics', 'RF Terminals'],
        certifications: ['OSHA Heavy Lift'],
        experience: 5,
        status: 'Active',
        birthday: '12-05',
        anniversary: new Date().toISOString().split('T')[0]
      });
    }, 1200);
  };

  const getStatusBadge = (status: Employee['status']) => {
    switch (status) {
      case 'Active':
        return <Badge variant="success">Active</Badge>;
      case 'On Leave':
        return <Badge variant="info">On Leave</Badge>;
      case 'Suspended':
        return <Badge variant="error">Suspended</Badge>;
      case 'Pending Onboarding':
        return <Badge variant="warning">Onboarding</Badge>;
      default:
        return <Badge variant="neutral">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Top Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">Active Employee Ledger</h2>
          <p className="text-xs text-slate-400">Complete corporate staff directories, certifications, and asset allocations</p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
            Export CSV
          </Button>
          <Button variant="outline" size="sm" onClick={handleImportCSV}>
            <Upload className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
            Import CSV
          </Button>
          <Button variant="primary" size="sm" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />
            Onboard Employee
          </Button>
        </div>
      </div>

      {/* Filter Card */}
      <Card variant="glass" className="p-4 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search Name, ID, email..."
            className="w-full pl-9 pr-4 py-1.5 text-xs rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-blue-500 text-slate-800 dark:text-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          className="w-full px-3 py-1.5 text-xs rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white"
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
        >
          <option value="All">All Departments</option>
          {deptsList.map((d, i) => <option key={i} value={d}>{d}</option>)}
        </select>

        <select
          className="w-full px-3 py-1.5 text-xs rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white"
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active Only</option>
          <option value="On Leave">On Leave Only</option>
          <option value="Suspended">Suspended / Deactivated</option>
          <option value="Pending Onboarding">Onboarding Queue</option>
        </select>

        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1 justify-between text-xs" 
            onClick={() => {
              setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
            }}
          >
            <span>Sort: {sortBy === 'name' ? 'Name' : sortBy === 'id' ? 'ID' : 'Joining Date'}</span>
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
          </Button>
        </div>
      </Card>

      {/* Directory Table Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Directory Table */}
        <Card variant="default" className="lg:col-span-2 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-900">
                  <th className="px-6 py-3 cursor-pointer" onClick={() => toggleSort('name')}>Employee Info</th>
                  <th className="px-6 py-3 cursor-pointer" onClick={() => toggleSort('id')}>Employee ID</th>
                  <th className="px-6 py-3">Department & Designation</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-900 text-xs">
                {filteredEmployees.map((emp) => (
                  <tr 
                    key={emp.id} 
                    className={`hover:bg-slate-50/50 dark:hover:bg-slate-900/10 cursor-pointer transition-colors ${selectedEmployee?.id === emp.id ? 'bg-blue-50/30 dark:bg-blue-900/5' : ''}`}
                    onClick={() => setSelectedEmployee(emp)}
                  >
                    <td className="px-6 py-3.5 flex items-center gap-3">
                      <img src={emp.photo} alt={emp.name} className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-800" />
                      <div>
                        <span className="font-bold text-slate-800 dark:text-white block">{emp.name}</span>
                        <span className="text-[10px] text-slate-400 block">{emp.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 font-mono text-slate-500">{emp.employeeId}</td>
                    <td className="px-6 py-3.5">
                      <span className="font-medium text-slate-700 dark:text-slate-300 block">{emp.designation}</span>
                      <span className="text-[10px] text-slate-400 block">{emp.department}</span>
                    </td>
                    <td className="px-6 py-3.5">{getStatusBadge(emp.status)}</td>
                    <td className="px-6 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end gap-1.5">
                        <Button variant="outline" size="xs" title="Edit Staff" onClick={() => handleEditOpen(emp)}>
                          <Edit3 className="w-3 h-3 text-slate-500" />
                        </Button>
                        <Button variant="outline" size="xs" title="Transfer Department" onClick={() => handleTransferOpen(emp)}>
                          <FileSpreadsheet className="w-3 h-3 text-indigo-500" />
                        </Button>
                        <Button variant="outline" size="xs" title="Assign Capital Asset" onClick={() => handleAssetOpen(emp)}>
                          <Plus className="w-3 h-3 text-emerald-500" />
                        </Button>
                        <Button variant="outline" size="xs" title="Suspended Roster" onClick={() => archiveEmployee(emp.id)}>
                          <UserMinus className="w-3 h-3 text-rose-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Right Side: Details Panel & ID Card Generator */}
        <div className="space-y-6">
          {selectedEmployee ? (
            <Card variant="default" className="relative overflow-hidden">
              <div className="h-2 w-full bg-blue-500 absolute top-0 left-0"></div>
              <CardHeader className="pt-6">
                <div className="flex items-start gap-4">
                  <img src={selectedEmployee.photo} alt={selectedEmployee.name} className="w-16 h-16 rounded-full object-cover border-2 border-white dark:border-slate-800 shadow" />
                  <div>
                    <CardTitle className="text-base font-black text-slate-800 dark:text-white">{selectedEmployee.name}</CardTitle>
                    <CardDescription>{selectedEmployee.designation}</CardDescription>
                    <div className="mt-1.5">{getStatusBadge(selectedEmployee.status)}</div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-5 text-xs">
                {/* Employee Info Block */}
                <div className="grid grid-cols-2 gap-3.5 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-md border border-slate-100 dark:border-slate-900">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">ID Code</span>
                    <span className="font-mono font-bold text-slate-700 dark:text-slate-350">{selectedEmployee.employeeId}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Joined Date</span>
                    <span className="font-medium text-slate-700 dark:text-slate-350">{selectedEmployee.joiningDate}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Salary Band</span>
                    <span className="font-medium text-slate-700 dark:text-slate-350">{selectedEmployee.salaryBand} (₹{selectedEmployee.salary.toLocaleString()})</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Reports To</span>
                    <span className="font-medium text-slate-700 dark:text-slate-350">{selectedEmployee.reportingManager}</span>
                  </div>
                </div>

                {/* Contact */}
                <div className="space-y-2.5">
                  <h4 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[10px]">Liaison & Contact</h4>
                  <div className="space-y-1.5 text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-slate-400" /> {selectedEmployee.email}</div>
                    <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-slate-400" /> {selectedEmployee.phone}</div>
                    <div className="flex items-center gap-2"><ShieldAlert className="w-3.5 h-3.5 text-slate-400" /> Emergency: {selectedEmployee.emergencyContact}</div>
                  </div>
                </div>

                {/* Skills & Certs */}
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[10px]">Expertise & Licenses</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedEmployee.skills.map((s, idx) => (
                      <span key={idx} className="bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-300 px-2 py-0.5 rounded text-[10px] font-medium border border-blue-100 dark:border-blue-900/30">{s}</span>
                    ))}
                    {selectedEmployee.certifications.map((c, idx) => (
                      <span key={idx} className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-300 px-2 py-0.5 rounded text-[10px] font-medium border border-emerald-100 dark:border-emerald-900/30">{c}</span>
                    ))}
                  </div>
                </div>

                {/* Asset Portfolio */}
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[10px]">Issued Capital Assets</h4>
                  <div className="space-y-1.5">
                    {assets.filter(a => a.currentOwnerId === selectedEmployee.id).map(a => (
                      <div key={a.id} className="flex justify-between items-center bg-slate-50 dark:bg-slate-900 px-3 py-2 rounded-md">
                        <div>
                          <span className="font-bold text-slate-700 dark:text-slate-300 block">{a.name}</span>
                          <span className="font-mono text-[9px] text-slate-400 block">{a.serialNumber}</span>
                        </div>
                        <Badge variant="outline">{a.condition}</Badge>
                      </div>
                    ))}
                    {assets.filter(a => a.currentOwnerId === selectedEmployee.id).length === 0 && (
                      <p className="text-[10px] text-slate-400 italic">No assets currently issued to this profile.</p>
                    )}
                  </div>
                </div>

                {/* Generate ID Button */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-900">
                  <Button variant="outline" size="sm" className="w-full text-xs font-bold" onClick={() => setIdCardEmployee(selectedEmployee)}>
                    <Printer className="w-3.5 h-3.5 mr-1.5 text-blue-500" />
                    Generate Commercial ID Card
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card variant="default" className="p-8 text-center text-slate-400 text-xs">
              Select an employee from the roster matrix to view details, issued capital equipment, and compile physical ID cards.
            </Card>
          )}

          {/* Interactive ID Card Mock Popup */}
          {idCardEmployee && (
            <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center p-4 z-50">
              <Card variant="glass" className="w-full max-w-sm overflow-hidden border border-slate-200 dark:border-slate-800">
                <div className="p-6 bg-blue-600 text-white text-center rounded-t-xl relative">
                  <h3 className="text-base font-black tracking-wider uppercase">BHARAT ERP LTD</h3>
                  <p className="text-[9px] tracking-widest text-blue-200 uppercase mt-0.5">Commercial Staff ID</p>
                  <Button variant="outline" size="xs" className="absolute top-4 right-4 text-white hover:bg-white/10" onClick={() => setIdCardEmployee(null)}>✕</Button>
                </div>
                <div className="p-6 bg-white dark:bg-slate-900 flex flex-col items-center text-center space-y-4">
                  <img src={idCardEmployee.photo} alt={idCardEmployee.name} className="w-24 h-24 rounded-full object-cover border-4 border-blue-50 shadow-md" />
                  <div>
                    <h4 className="text-lg font-black text-slate-900 dark:text-white">{idCardEmployee.name}</h4>
                    <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mt-0.5">{idCardEmployee.designation}</p>
                    <p className="text-[10px] text-slate-400 mt-1">{idCardEmployee.department}</p>
                  </div>

                  <div className="w-full border-t border-b border-slate-100 dark:border-slate-800 py-3 grid grid-cols-2 text-left text-[10px] gap-2.5">
                    <div>
                      <span className="text-slate-400 block uppercase font-bold tracking-wider">Employee ID</span>
                      <span className="font-mono text-slate-800 dark:text-white font-bold">{idCardEmployee.employeeId}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block uppercase font-bold tracking-wider">Joining Date</span>
                      <span className="text-slate-800 dark:text-white font-bold">{idCardEmployee.joiningDate}</span>
                    </div>
                  </div>

                  {/* Simulated barcode */}
                  <div className="space-y-1 w-full text-center flex flex-col items-center">
                    <div className="h-8 bg-slate-900 dark:bg-slate-100 w-4/5 flex justify-between px-2 items-center">
                      {Array.from({ length: 42 }).map((_, idx) => (
                        <div 
                          key={idx} 
                          className="h-full bg-white dark:bg-slate-900" 
                          style={{ width: `${idx % 4 === 0 ? '1px' : idx % 3 === 0 ? '3px' : '2px'}` }}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-[9px] text-slate-400 tracking-widest uppercase">*{idCardEmployee.employeeId}*</span>
                  </div>

                  <div className="flex gap-2 w-full pt-2">
                    <Button variant="outline" size="xs" className="flex-1 text-xs" onClick={() => {
                      showToast('Printing initiated', 'Sending print packet to zebra thermal queue.', 'success');
                      setIdCardEmployee(null);
                    }}>
                      Print Slip
                    </Button>
                    <Button variant="primary" size="xs" className="flex-1 text-xs" onClick={() => {
                      showToast('Downloaded PDF', 'Compiling PDF document wrapper.', 'success');
                      setIdCardEmployee(null);
                    }}>
                      Save PDF
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Onboard Employee Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <Card variant="glass" className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle className="text-sm">Onboard New Enterprise Staff</CardTitle>
              <CardDescription>Register contract or full-time personnel, salary bands, and management chains</CardDescription>
            </CardHeader>
            <form onSubmit={handleAddSubmit}>
              <CardContent className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Full Name</label>
                    <input
                      type="text"
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={addForm.name}
                      onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Official Email</label>
                    <input
                      type="email"
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={addForm.email}
                      onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Contact Number</label>
                    <input
                      type="text"
                      placeholder="+91..."
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={addForm.phone}
                      onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Emergency Contact</label>
                    <input
                      type="text"
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={addForm.emergencyContact}
                      onChange={(e) => setAddForm({ ...addForm, emergencyContact: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Department</label>
                    <select
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={addForm.department}
                      onChange={(e) => setAddForm({ ...addForm, department: e.target.value })}
                    >
                      {deptsList.map((d, idx) => <option key={idx} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Designation</label>
                    <input
                      type="text"
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={addForm.designation}
                      onChange={(e) => setAddForm({ ...addForm, designation: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Employment Type</label>
                    <select
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={addForm.employmentType}
                      onChange={(e) => setAddForm({ ...addForm, employmentType: e.target.value as any })}
                    >
                      <option value="Full-Time">Full-Time (Regular)</option>
                      <option value="Part-Time">Part-Time</option>
                      <option value="Contract">Contract (Third-Party)</option>
                      <option value="Intern">Internship</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Salary Band</label>
                    <select
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={addForm.salaryBand}
                      onChange={(e) => setAddForm({ ...addForm, salaryBand: e.target.value as any })}
                    >
                      <option value="Band A">Band A (C-Suite / Senior Director)</option>
                      <option value="Band B">Band B (Manager / Lead)</option>
                      <option value="Band C">Band C (Senior Associate)</option>
                      <option value="Band D">Band D (Operations Executive)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Base Salary (INR/Month)</label>
                    <input
                      type="number"
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={addForm.salary}
                      onChange={(e) => setAddForm({ ...addForm, salary: Number(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Reporting Manager</label>
                    <input
                      type="text"
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={addForm.reportingManager}
                      onChange={(e) => setAddForm({ ...addForm, reportingManager: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Birthday (MM-DD)</label>
                    <input
                      type="text"
                      placeholder="07-15"
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={addForm.birthday}
                      onChange={(e) => setAddForm({ ...addForm, birthday: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Joining Date</label>
                    <input
                      type="date"
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={addForm.joiningDate}
                      onChange={(e) => setAddForm({ ...addForm, joiningDate: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300">Skills (Comma Separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. GST compliance, RF Scanning, Route Logs"
                    className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    value={addForm.skills}
                    onChange={(e) => setAddForm({ ...addForm, skills: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300">Certifications (Comma Separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. OSHA Safety Cert, CA Inter"
                    className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    value={addForm.certifications}
                    onChange={(e) => setAddForm({ ...addForm, certifications: e.target.value })}
                  />
                </div>

                <div className="flex gap-2 pt-2 justify-end">
                  <Button variant="outline" type="button" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
                  <Button variant="primary" type="submit">Compile & Onboard</Button>
                </div>
              </CardContent>
            </form>
          </Card>
        </div>
      )}

      {/* Edit Employee Modal */}
      {isEditModalOpen && editForm && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center p-4 z-50">
          <Card variant="glass" className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-sm">Edit Employee Record</CardTitle>
              <CardDescription>Modify contact, designations, or operational parameters</CardDescription>
            </CardHeader>
            <form onSubmit={handleEditSubmit}>
              <CardContent className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300">Full Name</label>
                  <input
                    type="text"
                    className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Email Address</label>
                    <input
                      type="email"
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={editForm.email || ''}
                      onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Phone Number</label>
                    <input
                      type="text"
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={editForm.phone || ''}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Designation</label>
                    <input
                      type="text"
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={editForm.designation || ''}
                      onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Base Salary</label>
                    <input
                      type="number"
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={editForm.salary || 0}
                      onChange={(e) => setEditForm({ ...editForm, salary: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2 justify-end">
                  <Button variant="outline" type="button" onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
                  <Button variant="primary" type="submit">Update Record</Button>
                </div>
              </CardContent>
            </form>
          </Card>
        </div>
      )}

      {/* Transfer Modal */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center p-4 z-50">
          <Card variant="glass" className="w-full max-w-sm">
            <CardHeader>
              <CardTitle className="text-sm">Transfer Roster Department</CardTitle>
              <CardDescription>Shift corporate resource across department segments</CardDescription>
            </CardHeader>
            <form onSubmit={handleTransferSubmit}>
              <CardContent className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300">New Department</label>
                  <select
                    className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    value={transferForm.newDept}
                    onChange={(e) => setTransferForm({ ...transferForm, newDept: e.target.value })}
                  >
                    {deptsList.map((d, idx) => <option key={idx} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300">New Role / Designation</label>
                  <input
                    type="text"
                    className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    value={transferForm.newRole}
                    onChange={(e) => setTransferForm({ ...transferForm, newRole: e.target.value })}
                    required
                  />
                </div>

                <div className="flex gap-2 pt-2 justify-end">
                  <Button variant="outline" type="button" onClick={() => setIsTransferModalOpen(false)}>Cancel</Button>
                  <Button variant="primary" type="submit">Commit Transfer</Button>
                </div>
              </CardContent>
            </form>
          </Card>
        </div>
      )}

      {/* Assign Asset Modal */}
      {isAssetModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center p-4 z-50">
          <Card variant="glass" className="w-full max-w-sm">
            <CardHeader>
              <CardTitle className="text-sm">Issue Capital Asset</CardTitle>
              <CardDescription>Assign non-allocated hardware to this employee profile</CardDescription>
            </CardHeader>
            <form onSubmit={handleAssetSubmit}>
              <CardContent className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300">Available Roster Assets</label>
                  <select
                    className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    value={assetForm.assetId}
                    onChange={(e) => setAssetForm({ ...assetForm, assetId: e.target.value })}
                  >
                    {assets.filter(a => !a.currentOwnerId).slice(0, 15).map(a => (
                      <option key={a.id} value={a.id}>{a.name} ({a.serialNumber})</option>
                    ))}
                    {assets.filter(a => !a.currentOwnerId).length === 0 && (
                      <option value="">No assets available in database</option>
                    )}
                  </select>
                </div>

                <div className="flex gap-2 pt-2 justify-end">
                  <Button variant="outline" type="button" onClick={() => setIsAssetModalOpen(false)}>Cancel</Button>
                  <Button variant="primary" type="submit">Issue Equipment</Button>
                </div>
              </CardContent>
            </form>
          </Card>
        </div>
      )}

    </div>
  );
};
