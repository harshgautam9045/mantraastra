import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  CreditCard,
  FileText,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Utensils,
  Wrench,
  Clock,
  Lock,
  Search,
  ChevronRight,
} from 'lucide-react';
import { Badge, Button, Card, NivasaLogo } from '../components/ui';

const FEATURES = [
  {
    icon: CreditCard,
    title: 'Seamless Fee Payments',
    description: 'Track hostel rent, mess advances, and utility dues with instant digital receipts and Razorpay test checkout.',
  },
  {
    icon: ScanFace,
    title: 'Face Recognition Entry',
    description: 'Strict biometric gate verification — without a live recognized student face match, hostel entry is automatically denied.',
  },
  {
    icon: Utensils,
    title: 'Live Mess Management',
    description: 'Publish weekly meal schedules, post dining alerts, and collect meal-by-meal student ratings in one place.',
  },
  {
    icon: Wrench,
    title: 'Faster Maintenance',
    description: 'Students log room issues with priority tags; wardens assign staff and everyone sees real-time resolution notes.',
  },
  {
    icon: Bot,
    title: 'Smart Hostel Assistant',
    description: 'Ask about dinner tonight, pending dues, curfew rules, or complaint status — answered from live hostel data.',
  },
  {
    icon: Search,
    title: 'Notices & Lost and Found',
    description: 'Pinned hostel notices keep everyone aligned while a shared Lost & Found board reunites misplaced essentials.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Sign in with Roll Number',
    desc: 'Every resident and staff member logs in securely with role-based permissions enforced on the backend.',
  },
  {
    step: '02',
    title: 'Handle Daily Life Digitally',
    desc: 'Pay fees, check menus, apply for outpasses, raise complaints, or enter smoothly with live Face ID verification.',
  },
  {
    step: '03',
    title: 'Full Hostel Visibility',
    desc: 'Wardens, guards, mess managers, and admins monitor real-time status, analytics, and audit logs.',
  },
];

const ROLES = [
  {
    id: 'STUDENT',
    label: 'Students',
    headline: 'Everything about hostel life, one calm dashboard away.',
    perks: [
      'Check today’s mess menu & rate meals',
      'Pay semester fees online & download receipts',
      'Apply for outpasses & enroll Face ID for gate entry',
      'Raise maintenance tickets & chat with NIVASA AI',
    ],
  },
  {
    id: 'WARDEN',
    label: 'Wardens',
    headline: 'Approve outpasses and oversee your block without paper trails.',
    perks: [
      'Instant overview of occupancy, dues, and urgent tickets',
      'One-click outpass approval or rejection with remarks',
      'Assign maintenance complaints directly to technicians',
      'Publish pinned hostel notices & inspect gate logs',
    ],
  },
  {
    id: 'MESS_MANAGER',
    label: 'Mess Managers',
    headline: 'Plan weekly menus and turn student feedback into better meals.',
    perks: [
      'Full weekly breakfast, lunch, snacks & dinner editor',
      'Broadcast instant dining announcements to students',
      'Monitor meal ratings and resident comments',
      'Track authorized mess fee invoices cleanly',
    ],
  },
  {
    id: 'SECURITY_GUARD',
    label: 'Security Guards',
    headline: 'Verify every entry and exit in under two seconds.',
    perks: [
      'Scan student faces live at the hostel gate camera',
      'Without a recognized face match, entry is automatically blocked',
      'Log entry/exit timestamps with student verification card',
      'Auto-flag unrecognized attempts and notify the warden',
    ],
  },
  {
    id: 'MAINTENANCE_STAFF',
    label: 'Maintenance',
    headline: 'Clear assigned job queues with room numbers and priorities.',
    perks: [
      'View tickets sorted by urgency and category',
      'Move tasks from Assigned to In Progress to Resolved',
      'Add clear resolution notes sent directly to students',
      'Check room maintenance status across floors',
    ],
  },
  {
    id: 'SUPER_ADMIN',
    label: 'Super Admins',
    headline: 'Built for one hostel today, multi-hostel campuses tomorrow.',
    perks: [
      'Manage users, staff roles, and account status',
      'Create rooms and oversee bed allocations',
      'Monitor fee collections and complaint analytics',
      'Review immutable security & operational audit logs',
    ],
  },
];

export default function LandingPage() {
  const [activeRole, setActiveRole] = useState(ROLES[0]);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-blue-100/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link to="/">
            <NivasaLogo />
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="nav-link-royal transition hover:text-blue-700">Features</a>
            <a href="#how-it-works" className="nav-link-royal transition hover:text-blue-700">How it works</a>
            <a href="#roles" className="nav-link-royal transition hover:text-blue-700">For your role</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link to="/login">
              <Button variant="ghost" size="sm">Sign in</Button>
            </Link>
            <Link to="/login">
              <Button size="sm">
                Open Portal <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero — Crisp White + Royal Blue */}
      <section className="relative overflow-hidden border-b border-blue-100/70 bg-gradient-to-b from-blue-50/70 via-white to-white">
        {/* Soft royal blue ambient glow */}
        <div className="pointer-events-none absolute -top-24 right-[-6%] h-96 w-96 rounded-full bg-blue-200/45 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-[-6%] h-72 w-72 rounded-full bg-sky-100/70 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-6">
            <div className="animate-fade-up">
              <Badge tone="indigo" className="mb-5 px-3 py-1 shadow-xs">
                <Sparkles className="h-3 w-3" /> Smart Hostel Management Platform
              </Badge>
            </div>
            <h1 className="animate-fade-up delay-75 text-4xl font-bold tracking-tight text-blue-950 sm:text-5xl lg:leading-[1.08]">
              A smarter place <br className="hidden sm:block" />
              <span className="text-blue-700">to belong.</span>
            </h1>
            <p className="animate-fade-up delay-150 mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              NIVASA replaces paper registers, WhatsApp chaos, and manual fee receipts with one clean, role-based workspace built for students, wardens, mess teams, security, and admins.
            </p>
            <div className="animate-fade-up delay-225 mt-8 flex flex-wrap items-center gap-3">
              <Link to="/login">
                <Button size="lg">
                  Launch NIVASA <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#roles">
                <Button variant="outline" size="lg">
                  Explore 6 Role Dashboards
                </Button>
              </a>
            </div>
            <div className="animate-fade-up delay-300 mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-blue-700" /> Backend RBAC Security
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ScanFace className="h-3.5 w-3.5 text-blue-700" /> Face ID Gate Entry
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-blue-700" /> Multi-Hostel Ready
              </span>
            </div>
          </div>

          {/* Floating Royal Blue Preview Card */}
          <div className="animate-fade-up delay-225 lg:col-span-6">
            <div className="animate-float-slow">
              <Card className="overflow-hidden border-blue-100 bg-white shadow-2xl shadow-blue-900/12">
                <div className="flex items-center justify-between bg-gradient-to-r from-blue-900 via-blue-800 to-blue-700 px-5 py-3.5 text-white">
                  <div className="flex items-center gap-2.5">
                    <div className="animate-pulse-soft h-2.5 w-2.5 rounded-full bg-emerald-300" />
                    <span className="text-xs font-medium text-blue-50">Aravali Residence · Block A</span>
                  </div>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                    Student View
                  </span>
                </div>
                <div className="space-y-4 p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-500">Welcome back</p>
                      <p className="text-lg font-semibold text-blue-950">Aarav Sharma · 23CS104</p>
                    </div>
                    <Badge tone="indigo">Room A-204</Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-xl border border-blue-100/80 bg-blue-50/40 p-3 transition hover:border-blue-200 hover:bg-blue-50">
                      <p className="text-[11px] font-medium text-slate-500">Fee Status</p>
                      <p className="mt-1 text-base font-semibold text-blue-950">₹19,700</p>
                      <p className="text-[11px] text-amber-700">Due soon</p>
                    </div>
                    <div className="rounded-xl border border-blue-100/80 bg-blue-50/40 p-3 transition hover:border-blue-200 hover:bg-blue-50">
                      <p className="text-[11px] font-medium text-slate-500">Outpass</p>
                      <p className="mt-1 text-base font-semibold text-emerald-700">Approved</p>
                      <p className="text-[11px] text-slate-500">Pune · Wknd</p>
                    </div>
                    <div className="rounded-xl border border-blue-100/80 bg-blue-50/40 p-3 transition hover:border-blue-200 hover:bg-blue-50">
                      <p className="text-[11px] font-medium text-slate-500">Tickets</p>
                      <p className="mt-1 text-base font-semibold text-blue-950">2 Active</p>
                      <p className="text-[11px] text-blue-700">1 in progress</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 to-sky-50/70 p-4">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-900">
                        <Utensils className="h-3.5 w-3.5 text-blue-700" /> Today’s Dinner Menu
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-blue-700">
                        <Clock className="h-3 w-3" /> 7:30 – 9:30 PM
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-700">
                      Paneer Butter Masala, Dal Tadka, Tandoori Roti, Jeera Rice & Gulab Jamun
                    </p>
                  </div>

                  <div className="group flex items-center justify-between rounded-xl border border-slate-200/80 px-4 py-3 transition hover:border-blue-300 hover:bg-blue-50/40">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 text-white shadow-sm transition group-hover:scale-105">
                        <ScanFace className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-blue-950">Face Recognition Entry</p>
                        <p className="text-[11px] text-slate-500">Strict biometric gate verification</p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-700" />
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section id="features" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Core Modules</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
            Everyday hostel operations, thoughtfully simplified.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Every workflow is designed for speed on both phones and desktops — no training manual required.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <Card key={f.title} interactive className="group p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-all duration-300 group-hover:scale-105 group-hover:bg-blue-700 group-hover:text-white group-hover:shadow-md group-hover:shadow-blue-700/25">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-blue-950">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.description}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="border-y border-blue-100/70 bg-blue-50/40 py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">How It Works</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              From paper logs to live operations in three steps
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="card-interactive rounded-2xl border border-blue-100/80 bg-white p-6"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-blue-600 text-xs font-bold text-white shadow-sm shadow-blue-700/25">
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-semibold text-blue-950">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role-based Benefits */}
      <section id="roles" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Built for Everyone on Campus</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
            Six tailored dashboards. One unified platform.
          </h2>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {ROLES.map((role) => (
            <button
              key={role.id}
              onClick={() => setActiveRole(role)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 active:scale-95 cursor-pointer ${
                activeRole.id === role.id
                  ? 'bg-blue-700 text-white shadow-md shadow-blue-700/25'
                  : 'border border-blue-100 bg-white text-slate-600 hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-800'
              }`}
            >
              {role.label}
            </button>
          ))}
        </div>

        <Card key={activeRole.id} className="animate-fade-up mt-6 grid items-center gap-8 border-blue-100 p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Badge tone="indigo">{activeRole.label} Workspace</Badge>
            <h3 className="mt-3 text-xl font-semibold text-blue-950 sm:text-2xl">{activeRole.headline}</h3>
            <p className="mt-2 text-sm text-slate-500">
              Permissions are strictly enforced on the NIVASA backend API — every role sees only the tools and records it is authorized to access.
            </p>
            <Link to="/login" className="mt-6 inline-block">
              <Button>
                Try {activeRole.label} Demo <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="grid gap-3 lg:col-span-6">
            {activeRole.perks.map((perk) => (
              <div
                key={perk}
                className="flex items-start gap-3 rounded-xl border border-blue-100/80 bg-blue-50/40 px-4 py-3 transition hover:border-blue-200 hover:bg-blue-50"
              >
                <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-blue-700" />
                <span className="text-sm text-slate-700">{perk}</span>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-800 to-blue-700 px-6 py-12 text-center text-white shadow-xl shadow-blue-900/15 sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-60 w-60 rounded-full bg-sky-300/15 blur-3xl" />
          <div className="relative">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-white backdrop-blur-xs">
              <ShieldCheck className="h-5.5 w-5.5" />
            </div>
            <h2 className="mx-auto mt-5 max-w-xl text-2xl font-bold tracking-tight sm:text-3xl">
              Ready to modernize your hostel?
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-blue-100 sm:text-base">
              Explore the full working platform right now with pre-seeded accounts for students, wardens, mess managers, security, maintenance, and admins.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link to="/login">
                <Button
                  size="lg"
                  className="!bg-white !bg-none !text-blue-900 shadow-md hover:!bg-blue-50 hover:!text-blue-950"
                >
                  Sign in to NIVASA <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-white/30 bg-white/10 text-white hover:border-white/50 hover:bg-white/20 hover:text-white"
                >
                  <FileText className="h-4 w-4" /> View Modules
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-blue-100/80 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-10 sm:flex-row sm:items-center sm:px-8">
          <NivasaLogo showTagline />
          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-500">
            <span>Aravali Residence · Block A</span>
            <span>Multi-Hostel Ready Architecture</span>
            <span>© {new Date().getFullYear()} NIVASA</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
