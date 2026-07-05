import React, { useMemo } from 'react';
import { useHrAsset } from '../../context/HrAssetContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { 
  Users, UserCheck, UserX, Clock, Calendar, Gift, Award, 
  Layers, CheckSquare, Sparkles, TrendingUp, HelpCircle 
} from 'lucide-react';
import { motion } from 'motion/react';

export const HrDashboard: React.FC = () => {
  const { employees, attendance, leaves, approvals, aiInsights } = useHrAsset();

  const totalEmployees = employees.length;

  // Compute present today (date: '2026-07-05')
  const presentToday = useMemo(() => {
    return attendance.filter(r => r.date === '2026-07-05' && r.status === 'Present').length;
  }, [attendance]);

  const lateToday = useMemo(() => {
    return attendance.filter(r => r.date === '2026-07-05' && r.status === 'Late').length;
  }, [attendance]);

  const absentToday = useMemo(() => {
    return attendance.filter(r => r.date === '2026-07-05' && r.status === 'Absent').length;
  }, [attendance]);

  const onLeave = useMemo(() => {
    return employees.filter(e => e.status === 'On Leave').length;
  }, [employees]);

  // Upcoming Birthdays (July is 07)
  const upcomingBirthdays = useMemo(() => {
    return employees.filter(e => e.birthday.startsWith('07')).slice(0, 4);
  }, [employees]);

  // Upcoming Work Anniversaries (July)
  const upcomingAnniversaries = useMemo(() => {
    return employees.filter(e => e.anniversary.includes('-07-')).slice(0, 4);
  }, [employees]);

  // Department distribution
  const deptDistribution = useMemo(() => {
    const map: Record<string, number> = {};
    employees.forEach(e => {
      map[e.department] = (map[e.department] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [employees]);

  const maxDeptCount = useMemo(() => {
    return Math.max(...deptDistribution.map(d => d.value), 1);
  }, [deptDistribution]);

  // Pending leaves
  const pendingLeavesCount = useMemo(() => {
    return leaves.filter(l => l.status === 'Pending').length;
  }, [leaves]);

  const pendingApprovalsCount = useMemo(() => {
    return approvals.filter(a => a.status === 'Pending').length;
  }, [approvals]);

  // Average performance score
  const avgPerformance = useMemo(() => {
    if (employees.length === 0) return 0;
    const total = employees.reduce((sum, e) => sum + e.performanceScore, 0);
    return Math.round(total / employees.length);
  }, [employees]);

  return (
    <div className="space-y-6">
      {/* KPI Section */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card variant="glass">
          <CardContent className="p-4 flex flex-col justify-between h-24">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-wider">Total Staff</span>
              <Users className="w-4 h-4 text-blue-500" />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">{totalEmployees}</h3>
              <p className="text-[9px] text-slate-400 mt-0.5">Active profiles</p>
            </div>
          </CardContent>
        </Card>

        <Card variant="glass">
          <CardContent className="p-4 flex flex-col justify-between h-24">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-wider">Present Today</span>
              <UserCheck className="w-4 h-4 text-emerald-500" />
            </div>
            <div>
              <h3 className="text-xl font-black text-emerald-600 dark:text-emerald-400">{presentToday}</h3>
              <p className="text-[9px] text-emerald-500/80 font-bold mt-0.5">Checked In</p>
            </div>
          </CardContent>
        </Card>

        <Card variant="glass">
          <CardContent className="p-4 flex flex-col justify-between h-24">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-wider">Late Arrivals</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <div>
              <h3 className="text-xl font-black text-amber-600 dark:text-amber-400">{lateToday}</h3>
              <p className="text-[9px] text-slate-400 mt-0.5">After 09:00 AM</p>
            </div>
          </CardContent>
        </Card>

        <Card variant="glass">
          <CardContent className="p-4 flex flex-col justify-between h-24">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-wider">On Approved Leave</span>
              <Calendar className="w-4 h-4 text-indigo-500" />
            </div>
            <div>
              <h3 className="text-xl font-black text-indigo-600 dark:text-indigo-400">{onLeave}</h3>
              <p className="text-[9px] text-indigo-500/80 font-bold mt-0.5">{pendingLeavesCount} pending requests</p>
            </div>
          </CardContent>
        </Card>

        <Card variant="glass">
          <CardContent className="p-4 flex flex-col justify-between h-24 col-span-2 md:col-span-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-wider">Task Approvals</span>
              <CheckSquare className="w-4 h-4 text-rose-500" />
            </div>
            <div>
              <h3 className="text-xl font-black text-rose-600 dark:text-rose-400">{pendingApprovalsCount}</h3>
              <p className="text-[9px] text-slate-400 mt-0.5">Inbox reviews</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Distribution Chart */}
        <Card variant="default" className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm">Human Resource Allocation by Department</CardTitle>
            <CardDescription>Consolidated payroll count mapping across regional business departments</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {deptDistribution.map((dept, idx) => {
              const percentage = (dept.value / maxDeptCount) * 100;
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-800 dark:text-white">{dept.name}</span>
                    <span className="font-mono text-slate-400">{dept.value} staff ({Math.round(dept.value / totalEmployees * 100)}%)</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.5, delay: idx * 0.05 }}
                      className="h-full bg-blue-600 dark:bg-blue-500 rounded-full"
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Dynamic HR Performance & Training */}
        <Card variant="default">
          <CardHeader>
            <CardTitle className="text-sm">Staff Performance Indices</CardTitle>
            <CardDescription>KPI, skill index, and audit rate averages</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center py-4 border-b border-slate-100 dark:border-slate-900">
              <div className="text-3xl font-black text-blue-600 dark:text-blue-400">{avgPerformance}%</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">Average Productivity Index</div>
              <p className="text-[10px] text-slate-400 mt-1">Weighted score across 50 operations profiles</p>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-yellow-500" />
                  <span className="font-bold text-slate-700 dark:text-slate-350">Training Modules Complete</span>
                </div>
                <Badge variant="success">84.2%</Badge>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <span className="font-bold text-slate-700 dark:text-slate-350">Biometric Compliance Rate</span>
                </div>
                <Badge variant="success">98.4%</Badge>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-500" />
                  <span className="font-bold text-slate-700 dark:text-slate-350">Fulfillment Efficiency</span>
                </div>
                <Badge variant="info">91.8%</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Birthdays & Anniversaries Side-by-Side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card variant="default">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Gift className="w-4.5 h-4.5 text-pink-500" />
              <div>
                <CardTitle className="text-sm">Upcoming Birthdays</CardTitle>
                <CardDescription>Regional employee celebrations in July</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {upcomingBirthdays.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-900 text-xs">
                {upcomingBirthdays.map((e) => {
                  const [m, d] = e.birthday.split('-');
                  const dateStr = new Date(2026, Number(m) - 1, Number(d)).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                  return (
                    <div key={e.id} className="px-6 py-3 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                      <div>
                        <div className="font-bold text-slate-800 dark:text-white">{e.name}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{e.designation} | {e.department}</div>
                      </div>
                      <Badge variant="info">{dateStr}</Badge>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs">No birthdays this month.</div>
            )}
          </CardContent>
        </Card>

        <Card variant="default">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Award className="w-4.5 h-4.5 text-blue-500" />
              <div>
                <CardTitle className="text-sm">Upcoming Work Anniversaries</CardTitle>
                <CardDescription>Celebrating years of dedicated service in July</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {upcomingAnniversaries.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-900 text-xs">
                {upcomingAnniversaries.map((e) => {
                  const joinYear = new Date(e.joiningDate).getFullYear();
                  const tenure = 2026 - joinYear;
                  return (
                    <div key={e.id} className="px-6 py-3 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                      <div>
                        <div className="font-bold text-slate-800 dark:text-white">{e.name}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{e.designation} | Joined: {e.joiningDate}</div>
                      </div>
                      <Badge variant="success">{tenure} Year{tenure > 1 ? 's' : ''} tenure</Badge>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs">No anniversaries this month.</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
