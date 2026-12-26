import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BedDouble,
  Bot,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileText,
  Pin,
  ScanFace,
  Search,
  ShieldAlert,
  Star,
  Users,
  Utensils,
  Wrench,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Button, Card, LoadingScreen, statusTone } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { ROLE_LABELS, formatCurrency, formatDateTime, labelize, relativeTime } from '../lib/format';
import type { Complaint, GateLog, MessFeedback, MessMenu, Notice, NotificationItem, Outpass } from '../types';

interface DashboardData {
  role: string;
  hostel?: { name: string; blockLabel: string; curfewTime: string };
  room?: { roomNumber: string; floor: number; roomType: string; amenities: string[] } | null;
  roommates?: Array<{ fullName: string; rollNumber: string; department?: string }>;
  todayDay: string;
  todayMenu: MessMenu | null;
  notices: Notice[];
  notifications: NotificationItem[];
  stats: Record<string, number | string | boolean>;
  recentComplaints?: Complaint[];
  latestOutpass?: Outpass | null;
  activeQrPassCode?: string | null;
  charts?: {
    complaintsByCategory: Array<{ name: string; value: number }>;
    feeSummary: Array<{ name: string; value: number }>;
  };
  pendingOutpassList?: Outpass[];
  recentGateLogs?: GateLog[];
  recentFeedback?: MessFeedback[];
}

const CHART_COLORS = ['#1d4ed8', '#10b981', '#f59e0b', '#e11d48', '#0ea5e9', '#64748b'];

const STUDENT_QUICK_ACTIONS = [
  { label: 'Pay Hostel Fees', to: '/app/fees', icon: CreditCard, desc: 'Check dues & receipts' },
  { label: 'View Mess Menu', to: '/app/mess', icon: Utensils, desc: 'Weekly meal schedule' },
  { label: 'Raise Complaint', to: '/app/complaints', icon: Wrench, desc: 'Report room issue' },
  { label: 'Apply for Outpass', to: '/app/outpass', icon: ClipboardList, desc: 'Request leave pass' },
  { label: 'Face Entry', to: '/app/face-entry', icon: ScanFace, desc: 'Biometric gate ID' },
  { label: 'Lost and Found', to: '/app/lost-found', icon: Search, desc: 'Report or claim item' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<DashboardData>('/api/dashboard')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load dashboard'));
  }, []);

  if (error) {
    return (
      <Card className="p-6 text-center text-sm text-rose-700">
        {error}
      </Card>
    );
  }
  if (!data || !user) return <LoadingScreen />;

  // ========== STUDENT DASHBOARD ==========
  if (user.role === 'STUDENT') {
    const pendingAmount = Number(data.stats.pendingAmount ?? 0);
    const overdueCount = Number(data.stats.overdueCount ?? 0);
    const activeComplaints = Number(data.stats.activeComplaints ?? 0);
    const outpassStatus = String(data.stats.latestOutpassStatus ?? 'NONE');

    return (
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-blue-950 via-blue-800 to-blue-700 px-6 py-6 text-white shadow-lg shadow-blue-900/15 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-blue-200">
              {data.hostel?.name ?? 'Aravali Residence'} · {data.hostel?.blockLabel ?? 'Block A'}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">
              Welcome back, {user.fullName.split(' ')[0]}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              {user.rollNumber} · {user.department ?? 'Resident'} · Curfew {data.hostel?.curfewTime ?? '22:30'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/app/face-entry">
              <Button size="sm" className="!bg-white !bg-none !text-blue-900 hover:!bg-blue-50 shadow-sm">
                <ScanFace className="h-4 w-4" /> {data.stats.faceEnrolled ? 'Face ID Active' : 'Setup Face ID'}
              </Button>
            </Link>
            <Link to="/app/assistant">
              <Button size="sm" variant="outline" className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white">
                <Bot className="h-4 w-4" /> Ask AI
              </Button>
            </Link>
          </div>
        </div>

        {/* Stat Row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card interactive className="p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Pending Fees</span>
              <CreditCard className="h-4 w-4 text-slate-400" />
            </div>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{formatCurrency(pendingAmount)}</p>
            <p className={`mt-1 text-xs ${overdueCount > 0 ? 'text-rose-600 font-medium' : 'text-emerald-600'}`}>
              {overdueCount > 0 ? `${overdueCount} overdue invoice` : pendingAmount > 0 ? 'Due upcoming' : 'All dues cleared'}
            </p>
          </Card>

          <Card interactive className="p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Room Details</span>
              <BedDouble className="h-4 w-4 text-slate-400" />
            </div>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{data.room?.roomNumber ?? 'Unassigned'}</p>
            <p className="mt-1 text-xs text-slate-500">
              {data.room ? `Floor ${data.room.floor} · ${labelize(data.room.roomType)}` : 'Contact Warden'}
            </p>
          </Card>

          <Card interactive className="p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Outpass Status</span>
              <ClipboardList className="h-4 w-4 text-slate-400" />
            </div>
            <div className="mt-2">
              <Badge tone={statusTone(outpassStatus)} className="text-xs px-3 py-1">
                {outpassStatus === 'NONE' ? 'No active pass' : labelize(outpassStatus)}
              </Badge>
            </div>
            <p className="mt-2 truncate text-xs text-slate-500">
              {data.latestOutpass ? data.latestOutpass.destination : 'Apply anytime online'}
            </p>
          </Card>

          <Card interactive className="p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Active Complaints</span>
              <Wrench className="h-4 w-4 text-slate-400" />
            </div>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{activeComplaints}</p>
            <p className="mt-1 text-xs text-slate-500">
              {activeComplaints > 0 ? 'Track live resolution' : 'Everything looks good'}
            </p>
          </Card>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {STUDENT_QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.to}
                  to={action.to}
                  className="group rounded-2xl border border-slate-200/80 bg-white p-4 transition hover:border-blue-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-900/10"
                >
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition group-hover:bg-blue-700 group-hover:text-white">
                    <Icon className="h-4 w-4" />
                  </div>
                  <p className="text-xs font-semibold text-slate-900">{action.label}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{action.desc}</p>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Two-column body */}
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Today's Mess Menu */}
          <Card className="p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Today’s Mess Menu</h2>
                <p className="text-xs text-slate-500">{data.todayDay} · Aravali Dining Hall</p>
              </div>
              <Link to="/app/mess" className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline">
                Full week <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {data.todayMenu ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  { label: 'Breakfast', time: '7:30 – 9:30 AM', items: data.todayMenu.breakfast },
                  { label: 'Lunch', time: '12:30 – 2:30 PM', items: data.todayMenu.lunch },
                  { label: 'Snacks', time: '5:00 – 6:15 PM', items: data.todayMenu.snacks },
                  { label: 'Dinner', time: '7:30 – 9:30 PM', items: data.todayMenu.dinner },
                ].map((meal) => (
                  <div key={meal.label} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-900">{meal.label}</span>
                      <span className="text-[10px] text-slate-400">{meal.time}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{meal.items}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-xs text-slate-500">Menu not yet published for today.</p>
            )}
          </Card>

          {/* Room & Notifications */}
          <div className="space-y-5 lg:col-span-5">
            <Card interactive className="p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Your Room & Roommates</h2>
                <Badge tone="slate">{data.room?.roomNumber ?? '—'}</Badge>
              </div>
              {data.room?.amenities && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {data.room.amenities.map((a) => (
                    <span key={a} className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] text-slate-600">
                      {a}
                    </span>
                  ))}
                </div>
              )}
              <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                {data.roommates && data.roommates.length > 0 ? (
                  data.roommates.map((rm) => (
                    <div key={rm.rollNumber} className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800">{rm.fullName}</span>
                      <span className="text-slate-400">{rm.rollNumber}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">Single occupancy or no roommates assigned yet.</p>
                )}
              </div>
            </Card>

            <Card interactive className="p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Recent Notifications</h2>
                <span className="text-[11px] text-slate-400">{data.notifications.length} recent</span>
              </div>
              <div className="mt-3 space-y-2.5">
                {data.notifications.slice(0, 3).map((n) => (
                  <Link
                    key={n.id}
                    to={n.linkPath || '/app'}
                    className="block rounded-xl border border-slate-100 bg-slate-50/60 p-3 transition hover:bg-blue-50/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">{n.title}</span>
                      <span className="text-[10px] text-slate-400">{relativeTime(n.createdAt)}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-600">{n.message}</p>
                  </Link>
                ))}
              </div>
            </Card>
          </div>
        </div>

        {/* Active Complaints & Notices */}
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Your Complaints</h2>
              <Link to="/app/complaints" className="text-xs font-medium text-blue-700 hover:underline">
                View all
              </Link>
            </div>
            <div className="mt-4 space-y-2.5">
              {data.recentComplaints && data.recentComplaints.length > 0 ? (
                data.recentComplaints.map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3.5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900">{c.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {labelize(c.category)} · {relativeTime(c.createdAt)}
                      </p>
                    </div>
                    <Badge tone={statusTone(c.status)}>{labelize(c.status)}</Badge>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">No complaints submitted yet.</p>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Hostel Notices</h2>
              <Link to="/app/notices" className="text-xs font-medium text-blue-700 hover:underline">
                Notice board
              </Link>
            </div>
            <div className="mt-4 space-y-2.5">
              {data.notices.slice(0, 3).map((n) => (
                <div key={n.id} className="rounded-xl border border-slate-100 px-3.5 py-3">
                  <div className="flex items-center gap-2">
                    {n.pinned && <Pin className="h-3 w-3 text-blue-600" />}
                    <span className="text-xs font-semibold text-slate-900">{n.title}</span>
                    <Badge tone={statusTone(n.category)} className="ml-auto">{labelize(n.category)}</Badge>
                  </div>
                  <p className="mt-1 line-clamp-1 text-[11px] text-slate-500">{n.content}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // ========== STAFF / WARDEN / MESS / SECURITY / MAINTENANCE / ADMIN DASHBOARD ==========
  const roleStats = (() => {
    switch (user.role) {
      case 'MESS_MANAGER':
        return [
          { label: 'Average Meal Rating', value: `${data.stats.avgMessRating ?? 0} / 5`, sub: `${data.stats.feedbackCount ?? 0} student reviews`, icon: Star },
          { label: 'Total Residents', value: String(data.stats.totalStudents ?? 0), sub: 'Subscribed to dining', icon: Users },
          { label: 'Today’s Schedule', value: data.todayDay, sub: 'Menu published', icon: Utensils },
          { label: 'Mess Notices', value: String(data.notices.length), sub: 'Active board items', icon: FileText },
        ];
      case 'SECURITY_GUARD':
        return [
          { label: 'Gate Movements', value: String(data.stats.todayGateMovements ?? 0), sub: 'Face-verified logs', icon: ScanFace },
          { label: 'Blocked Attempts', value: String(data.stats.flaggedGateEvents ?? 0), sub: 'Unrecognized faces', icon: ShieldAlert },
          { label: 'Approved Outpasses', value: String(data.stats.approvedOutpasses ?? 0), sub: 'Authorized outside', icon: CheckCircle2 },
          { label: 'Curfew Time', value: data.hostel?.curfewTime ?? '22:30', sub: data.hostel?.blockLabel ?? 'Block A', icon: AlertTriangle },
        ];
      case 'MAINTENANCE_STAFF':
        return [
          { label: 'Assigned To Me', value: String(data.stats.myAssignedTasks ?? 0), sub: 'Active jobs', icon: Wrench },
          { label: 'Open Unassigned', value: String(data.stats.openComplaints ?? 0), sub: 'Waiting triage', icon: AlertTriangle },
          { label: 'Resolved Tickets', value: String(data.stats.resolvedComplaints ?? 0), sub: 'Completed work', icon: CheckCircle2 },
          { label: 'Total Rooms', value: String(data.stats.totalRooms ?? 0), sub: data.hostel?.blockLabel ?? 'Block A', icon: BedDouble },
        ];
      default:
        return [
          { label: 'Total Students', value: String(data.stats.totalStudents ?? 0), sub: `${data.stats.occupiedBeds ?? 0} / ${data.stats.totalCapacity ?? 0} beds occupied`, icon: Users },
          { label: 'Pending Outpasses', value: String(data.stats.pendingOutpasses ?? 0), sub: 'Awaiting decision', icon: ClipboardList },
          { label: 'Active Complaints', value: String(data.stats.activeComplaints ?? 0), sub: `${data.stats.openComplaints ?? 0} unassigned`, icon: Wrench },
          { label: 'Fees Collected', value: formatCurrency(Number(data.stats.totalCollectedFees ?? 0)), sub: `${formatCurrency(Number(data.stats.totalPendingFees ?? 0))} pending`, icon: CreditCard },
        ];
    }
  })();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-blue-950 via-blue-800 to-blue-700 px-6 py-6 text-white shadow-lg shadow-blue-900/15 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-blue-200">
            {ROLE_LABELS[user.role]} Console · {data.hostel?.name ?? 'Aravali Residence'}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Hello, {user.fullName}</h1>
          <p className="mt-1 text-sm text-slate-300">
            Live operational overview for {data.hostel?.blockLabel ?? 'Block A'}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {user.role === 'SECURITY_GUARD' && (
            <Link to="/app/face-entry">
              <Button size="sm" className="!bg-white !bg-none !text-blue-900 hover:!bg-blue-50 shadow-sm">
                <ScanFace className="h-4 w-4" /> Open Face Scanner
              </Button>
            </Link>
          )}
          {user.role === 'MESS_MANAGER' && (
            <Link to="/app/mess">
              <Button size="sm" className="!bg-white !bg-none !text-blue-900 hover:!bg-blue-50 shadow-sm">
                <Utensils className="h-4 w-4" /> Edit Weekly Menu
              </Button>
            </Link>
          )}
          {(user.role === 'WARDEN' || user.role === 'SUPER_ADMIN') && (
            <>
              <Link to="/app/face-entry">
                <Button size="sm" className="!bg-white !bg-none !text-blue-900 hover:!bg-blue-50 shadow-sm">
                  <ScanFace className="h-4 w-4" /> Face ID &amp; Entry
                </Button>
              </Link>
              <Link to="/app/attendance">
                <Button size="sm" variant="outline" className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white">
                  Attendance
                </Button>
              </Link>
              <Link to="/app/outpass">
                <Button size="sm" variant="outline" className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white">
                  <ClipboardList className="h-4 w-4" /> Outpasses
                </Button>
              </Link>
            </>
          )}
          {user.role === 'MAINTENANCE_STAFF' && (
            <Link to="/app/complaints">
              <Button size="sm" className="!bg-white !bg-none !text-blue-900 hover:!bg-blue-50 shadow-sm">
                <Wrench className="h-4 w-4" /> View Job Queue
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {roleStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="p-5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>{stat.label}</span>
                <Icon className="h-4 w-4 text-slate-400" />
              </div>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{stat.value}</p>
              <p className="mt-1 text-xs text-slate-500">{stat.sub}</p>
            </Card>
          );
        })}
      </div>

      {/* Analytics charts for Warden & Admin */}
      {['WARDEN', 'SUPER_ADMIN'].includes(user.role) && data.charts && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="p-6">
            <h2 className="text-sm font-semibold text-slate-900">Complaints by Category</h2>
            <p className="text-xs text-slate-500">Distribution of reported hostel maintenance issues</p>
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.charts.complaintsByCategory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }} />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {data.charts.complaintsByCategory.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-sm font-semibold text-slate-900">Fee Collection Overview</h2>
            <p className="text-xs text-slate-500">Collected vs pending and overdue hostel dues (INR)</p>
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.charts.feeSummary}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    <Cell fill="#10b981" />
                    <Cell fill="#f59e0b" />
                    <Cell fill="#e11d48" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {/* Role-specific live activity tables */}
      <div className="grid gap-5 lg:grid-cols-2">
        {user.role === 'SECURITY_GUARD' ? (
          <Card className="p-6 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Recent Gate Activity</h2>
              <Link to="/app/face-entry" className="text-xs font-medium text-blue-700 hover:underline">
                Full gate log
              </Link>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-100 text-slate-500">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Student</th>
                    <th className="py-2 pr-4 font-medium">Gate</th>
                    <th className="py-2 pr-4 font-medium">Action</th>
                    <th className="py-2 pr-4 font-medium">Details</th>
                    <th className="py-2 font-medium">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(data.recentGateLogs ?? []).map((log) => (
                    <tr key={log.id}>
                      <td className="py-3 pr-4 font-medium text-slate-900">{log.studentName}</td>
                      <td className="py-3 pr-4 text-slate-600">{log.gateName}</td>
                      <td className="py-3 pr-4"><Badge tone={statusTone(log.action)}>{log.action}</Badge></td>
                      <td className="py-3 pr-4 text-slate-600">{log.reason}</td>
                      <td className="py-3 text-slate-400">{formatDateTime(log.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ) : user.role === 'MESS_MANAGER' ? (
          <Card className="p-6 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Recent Student Feedback</h2>
              <Link to="/app/mess" className="text-xs font-medium text-blue-700 hover:underline">
                Manage menu
              </Link>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(data.recentFeedback ?? []).map((fb) => (
                <div key={fb.id} className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900">{fb.studentName}</span>
                    <Badge tone={fb.rating >= 4 ? 'emerald' : 'amber'}>{fb.rating} / 5 · {labelize(fb.mealType)}</Badge>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{fb.comment}</p>
                </div>
              ))}
            </div>
          </Card>
        ) : (
          <>
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Recent Complaints</h2>
                <Link to="/app/complaints" className="text-xs font-medium text-blue-700 hover:underline">
                  Manage
                </Link>
              </div>
              <div className="mt-4 space-y-2.5">
                {(data.recentComplaints ?? []).slice(0, 4).map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3.5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900">{c.title}</p>
                      <p className="text-[11px] text-slate-500">
                        Room {c.roomNumber} · {c.studentName}
                      </p>
                    </div>
                    <Badge tone={statusTone(c.status)}>{labelize(c.status)}</Badge>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Pending Outpass Requests</h2>
                <Link to="/app/outpass" className="text-xs font-medium text-blue-700 hover:underline">
                  Review all
                </Link>
              </div>
              <div className="mt-4 space-y-2.5">
                {(data.pendingOutpassList ?? []).length > 0 ? (
                  (data.pendingOutpassList ?? []).map((o) => (
                    <div key={o.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3.5 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900">{o.studentName} · {o.destination}</p>
                        <p className="text-[11px] text-slate-500">
                          {labelize(o.passType)} · Room {o.roomNumber}
                        </p>
                      </div>
                      <Badge tone="amber">Pending</Badge>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">No pending outpass requests right now.</p>
                )}
              </div>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
