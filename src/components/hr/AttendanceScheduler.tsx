import React, { useState, useMemo } from 'react';
import { useHrAsset, AttendanceRecord, LeaveRequest, ShiftRoster } from '../../context/HrAssetContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useToast } from '../ui/Toast';
import { 
  Calendar, Clock, UserCheck, CheckCircle2, AlertTriangle, 
  RefreshCw, Plus, ShieldCheck, MapPin, QrCode, FileText, Send, Check, X 
} from 'lucide-react';
import { motion } from 'motion/react';

export const AttendanceScheduler: React.FC = () => {
  const { 
    attendance, 
    leaves, 
    shifts, 
    employees, 
    checkInEmployee, 
    checkOutEmployee, 
    syncBiometrics, 
    applyLeave 
  } = useHrAsset();
  
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'daily' | 'leaves' | 'shifts'>('daily');

  // Daily Attendance Search/Filter
  const [attSearch, setAttSearch] = useState('');
  const [attDateFilter, setAttDateFilter] = useState('2026-07-05');

  // Leave Form State
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [selectedLeaveStaff, setSelectedLeaveStaff] = useState('emp-1');
  const [leaveForm, setLeaveForm] = useState({
    type: 'Casual Leave' as LeaveRequest['type'],
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    reason: ''
  });

  // Shift Form State
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [selectedShiftStaff, setSelectedShiftStaff] = useState('emp-1');
  const [shiftForm, setShiftForm] = useState({
    date: new Date().toISOString().split('T')[0],
    shift: 'Morning (06:00 - 14:00)' as ShiftRoster['shift']
  });

  // Simulator States
  const [simulationStaff, setSimulationStaff] = useState('emp-1');

  // Leave Balances mock data map (standard)
  const leaveBalances: Record<string, { casual: number; sick: number; earned: number }> = {
    'Casual Leave': { casual: 12, sick: 10, earned: 24 },
    'Sick Leave': { casual: 12, sick: 10, earned: 24 },
    'Earned Leave': { casual: 12, sick: 10, earned: 24 }
  };

  const filteredAttendance = useMemo(() => {
    return attendance.filter(r => {
      const matchesSearch = r.employeeName.toLowerCase().includes(attSearch.toLowerCase()) ||
                            r.department.toLowerCase().includes(attSearch.toLowerCase());
      const matchesDate = r.date === attDateFilter;
      return matchesSearch && matchesDate;
    });
  }, [attendance, attSearch, attDateFilter]);

  const uniqueDates = useMemo(() => {
    return Array.from(new Set(attendance.map(r => r.date))).sort().reverse();
  }, [attendance]);

  const handleApplyLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveForm.reason) {
      showToast('Reason required', 'Please provide a clear reason for applying leave.', 'warning');
      return;
    }
    applyLeave({
      employeeId: selectedLeaveStaff,
      type: leaveForm.type,
      startDate: leaveForm.startDate,
      endDate: leaveForm.endDate,
      reason: leaveForm.reason
    });
    setIsLeaveModalOpen(false);
    setLeaveForm({
      type: 'Casual Leave',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      reason: ''
    });
  };

  const getAttStatusBadge = (status: AttendanceRecord['status']) => {
    switch (status) {
      case 'Present':
        return <Badge variant="success">Present</Badge>;
      case 'Late':
        return <Badge variant="warning">Late Arrival</Badge>;
      case 'Absent':
        return <Badge variant="error">Absent</Badge>;
      case 'Half Day':
        return <Badge variant="info">Half Day</Badge>;
      default:
        return <Badge variant="neutral">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Top Banner and Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">Attendance, Leaves & Shifts</h2>
          <p className="text-xs text-slate-400">Manage real-time biometric synchronization, leave balance matrices, and work rosters</p>
        </div>

        <div className="flex gap-2 bg-slate-100 dark:bg-slate-900 p-1 rounded-md self-start md:self-auto">
          <button 
            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-colors ${activeTab === 'daily' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}
            onClick={() => setActiveTab('daily')}
          >
            Daily Log
          </button>
          <button 
            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-colors ${activeTab === 'leaves' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}
            onClick={() => setActiveTab('leaves')}
          >
            Leave Desk ({leaves.filter(l => l.status === 'Pending').length})
          </button>
          <button 
            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-colors ${activeTab === 'shifts' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}
            onClick={() => setActiveTab('shifts')}
          >
            Shift Rosters
          </button>
        </div>
      </div>

      {activeTab === 'daily' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Daily Table */}
          <Card variant="default" className="lg:col-span-2 overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle className="text-sm">Attendance Register</CardTitle>
                <CardDescription>Daily clock-in lists for {attDateFilter}</CardDescription>
              </div>
              <div className="flex gap-2">
                <select 
                  className="px-2 py-1 text-xs border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                  value={attDateFilter}
                  onChange={(e) => setAttDateFilter(e.target.value)}
                >
                  {uniqueDates.map((d, i) => <option key={i} value={d}>{d}</option>)}
                </select>
                <Button variant="outline" size="sm" onClick={syncBiometrics}>
                  <RefreshCw className="w-3.5 h-3.5 mr-1.5 text-blue-500 animate-spin-hover" />
                  Sync Biometric Logs
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="px-6 pb-4">
                <input
                  type="text"
                  placeholder="Search staff or department..."
                  className="w-full px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                  value={attSearch}
                  onChange={(e) => setAttSearch(e.target.value)}
                />
              </div>

              <div className="overflow-x-auto border-t border-slate-100 dark:border-slate-900">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-900">
                      <th className="px-6 py-3">Employee Name</th>
                      <th className="px-6 py-3">In</th>
                      <th className="px-6 py-3">Out</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3">Method</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-900 text-xs">
                    {filteredAttendance.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                        <td className="px-6 py-3.5 font-bold text-slate-800 dark:text-white">{log.employeeName}</td>
                        <td className="px-6 py-3.5 font-mono text-slate-600 dark:text-slate-300">{log.checkIn}</td>
                        <td className="px-6 py-3.5 font-mono text-slate-600 dark:text-slate-300">{log.checkOut}</td>
                        <td className="px-6 py-3.5">{getAttStatusBadge(log.status)}</td>
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-1.5">
                            {log.qrVerified ? <QrCode className="w-3.5 h-3.5 text-emerald-500" /> : <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />}
                            <span className="text-[10px] text-slate-400">{log.location}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredAttendance.length === 0 && (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-400 text-xs italic">No check-in logs matching criteria.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Right Side Check-In Simulator */}
          <Card variant="default">
            <CardHeader>
              <CardTitle className="text-sm">Device check-in Terminal Simulator</CardTitle>
              <CardDescription>Simulates biometric terminal check-in, QR check-in, or geo-locked punch loops</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-600 dark:text-slate-300 block">Select Employee</label>
                <select 
                  className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                  value={simulationStaff}
                  onChange={(e) => setSimulationStaff(e.target.value)}
                >
                  {employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.department})</option>)}
                </select>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded border border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-rose-500" /> <span className="font-bold">Virtual Coordinate Terminal</span></div>
                <p className="text-[10px] text-slate-400">Lat: 19.0760 N, Lng: 72.8777 E (Mumbai GIDC Main Gate Shed 1)</p>
                <Badge variant="success">Geo-fenced boundary active</Badge>
              </div>

              <div className="space-y-2 pt-2">
                <Button variant="primary" className="w-full text-xs font-bold" onClick={() => checkInEmployee(simulationStaff, 19.076, 72.877, 'Geo-location')}>
                  <MapPin className="w-3.5 h-3.5 mr-1.5" />
                  Clock In (Punch Geolocation)
                </Button>
                <Button variant="outline" className="w-full text-xs font-bold border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10" onClick={() => checkInEmployee(simulationStaff, 19.076, 72.877, 'QR')}>
                  <QrCode className="w-3.5 h-3.5 mr-1.5 text-emerald-500" />
                  Clock In (Scan Secure QR)
                </Button>
                <Button variant="outline" className="w-full text-xs font-bold" onClick={() => checkOutEmployee(simulationStaff)}>
                  <Clock className="w-3.5 h-3.5 mr-1.5" />
                  Register Clock Out
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'leaves' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Leaves List */}
          <Card variant="default" className="lg:col-span-2 overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle className="text-sm">Leave Applications Ledger</CardTitle>
                <CardDescription>Comprehensive tracking index of sick, casual, or emergency leaves</CardDescription>
              </div>
              <Button variant="primary" size="sm" onClick={() => setIsLeaveModalOpen(true)}>
                <Plus className="w-3.5 h-3.5 mr-1" />
                Apply Leave Request
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-900">
                      <th className="px-6 py-3">Employee Name</th>
                      <th className="px-6 py-3">Leave Type</th>
                      <th className="px-6 py-3">Dates</th>
                      <th className="px-6 py-3">Reason</th>
                      <th className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-900 text-xs">
                    {leaves.map((l) => (
                      <tr key={l.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                        <td className="px-6 py-3.5 font-bold text-slate-800 dark:text-white">
                          <div>
                            {l.employeeName}
                            <span className="text-[9px] text-slate-400 block font-normal">{l.department}</span>
                          </div>
                        </td>
                        <td className="px-6 py-3.5">{l.type}</td>
                        <td className="px-6 py-3.5 font-mono text-slate-500">{l.startDate} to {l.endDate}</td>
                        <td className="px-6 py-3.5 max-w-[180px] truncate" title={l.reason}>{l.reason}</td>
                        <td className="px-6 py-3.5">
                          {l.status === 'Approved' ? (
                            <Badge variant="success">Approved</Badge>
                          ) : l.status === 'Rejected' ? (
                            <Badge variant="error">Rejected</Badge>
                          ) : (
                            <Badge variant="warning">Pending Manager Approval</Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Right Side Leave Matrix */}
          <Card variant="default">
            <CardHeader>
              <CardTitle className="text-sm">Approved Annual Leave Balance Matrices</CardTitle>
              <CardDescription>Assigned leave quotas mapped against 2026 cycles</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="space-y-3">
                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-900 pb-2">
                  <span className="font-bold text-slate-700 dark:text-slate-300">Casual Leave (CL)</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-950 dark:text-white">8 / 12</span>
                    <span className="text-[10px] text-slate-400">Days left</span>
                  </div>
                </div>

                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-900 pb-2">
                  <span className="font-bold text-slate-700 dark:text-slate-300">Sick Leave (SL)</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-950 dark:text-white">10 / 10</span>
                    <span className="text-[10px] text-slate-400">Days left</span>
                  </div>
                </div>

                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-900 pb-2">
                  <span className="font-bold text-slate-700 dark:text-slate-300">Earned Leave (EL)</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-950 dark:text-white">21 / 24</span>
                    <span className="text-[10px] text-slate-400">Days left</span>
                  </div>
                </div>

                <div className="flex justify-between items-center pb-2">
                  <span className="font-bold text-slate-700 dark:text-slate-300">Maternity/Paternity (ML)</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-950 dark:text-white">180 / 180</span>
                    <span className="text-[10px] text-slate-400">Days left</span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 rounded text-[10px] text-blue-700 dark:text-blue-300 flex gap-2">
                <Calendar className="w-4 h-4 shrink-0 text-blue-500" />
                <div>
                  <span className="font-bold block">Holiday Calendar Integration Active</span>
                  Upcoming Gazetted off: Independence Day (15th August). No payroll deductions applied.
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'shifts' && (
        <Card variant="default" className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-sm">Roster Shift Planning Matrix</CardTitle>
              <CardDescription>Shift rotation schedule mapping across logistics and warehouse nodes</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => {
              showToast('Roster Automated', 'Re-allocating night rosters dynamically based on experience.', 'success');
            }}>
              <RefreshCw className="w-3.5 h-3.5 mr-1 text-slate-500" />
              Auto-balance Weekly Offs
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-900">
                    <th className="px-6 py-3">Employee</th>
                    <th className="px-6 py-3">Department</th>
                    <th className="px-6 py-3">July 05 Shift</th>
                    <th className="px-6 py-3">July 06 Shift</th>
                    <th className="px-6 py-3">July 07 Shift</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-900 text-xs">
                  {employees.slice(0, 10).map((emp) => {
                    const s5 = shifts.find(s => s.employeeId === emp.id && s.date === '2026-07-05')?.shift || 'Morning (06:00 - 14:00)';
                    const s6 = shifts.find(s => s.employeeId === emp.id && s.date === '2026-07-06')?.shift || 'Morning (06:00 - 14:00)';
                    const s7 = shifts.find(s => s.employeeId === emp.id && s.date === '2026-07-07')?.shift || 'Weekly Off';
                    return (
                      <tr key={emp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                        <td className="px-6 py-3.5 font-bold text-slate-800 dark:text-white">{emp.name}</td>
                        <td className="px-6 py-3.5 text-slate-500">{emp.department}</td>
                        <td className="px-6 py-3.5">
                          <Badge variant={s5.includes('Weekly') ? 'neutral' : s5.includes('Morning') ? 'success' : 'info'}>{s5}</Badge>
                        </td>
                        <td className="px-6 py-3.5">
                          <Badge variant={s6.includes('Weekly') ? 'neutral' : s6.includes('Morning') ? 'success' : 'info'}>{s6}</Badge>
                        </td>
                        <td className="px-6 py-3.5">
                          <Badge variant={s7.includes('Weekly') ? 'neutral' : s7.includes('Morning') ? 'success' : 'info'}>{s7}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Apply Leave Modal */}
      {isLeaveModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center p-4 z-50">
          <Card variant="glass" className="w-full max-w-sm">
            <CardHeader>
              <CardTitle className="text-sm">Apply for Leave</CardTitle>
              <CardDescription>Initiates multi-tier corporate leave verification loop</CardDescription>
            </CardHeader>
            <form onSubmit={handleApplyLeaveSubmit}>
              <CardContent className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300 block">Applying Personnel</label>
                  <select 
                    className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    value={selectedLeaveStaff}
                    onChange={(e) => setSelectedLeaveStaff(e.target.value)}
                  >
                    {employees.slice(0, 15).map(e => <option key={e.id} value={e.id}>{e.name} ({e.department})</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300 block">Leave Category</label>
                  <select 
                    className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    value={leaveForm.type}
                    onChange={(e) => setLeaveForm({ ...leaveForm, type: e.target.value as any })}
                  >
                    <option value="Casual Leave">Casual Leave (CL)</option>
                    <option value="Sick Leave">Sick Leave (SL)</option>
                    <option value="Earned Leave">Earned Leave (EL)</option>
                    <option value="Maternity Leave">Maternity Leave (ML)</option>
                    <option value="Emergency Leave">Emergency Leave</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Start Date</label>
                    <input 
                      type="date"
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={leaveForm.startDate}
                      onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">End Date</label>
                    <input 
                      type="date"
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={leaveForm.endDate}
                      onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300 block">Justification Reason</label>
                  <textarea 
                    className="w-full p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    rows={3}
                    placeholder="Provide professional rationale..."
                    value={leaveForm.reason}
                    onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                  />
                </div>

                <div className="flex gap-2 pt-2 justify-end">
                  <Button variant="outline" type="button" onClick={() => setIsLeaveModalOpen(false)}>Cancel</Button>
                  <Button variant="primary" type="submit">Submit Request</Button>
                </div>
              </CardContent>
            </form>
          </Card>
        </div>
      )}

    </div>
  );
};
