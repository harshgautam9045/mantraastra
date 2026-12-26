import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { db } from '../data/store.js';
import { requireAuth } from '../middleware/auth.js';
import type { DayOfWeek } from '../types/index.js';

export const assistantRouter = Router();

const DAY_NAMES: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const chatSchema = z.object({
  message: z.string().trim().min(1).max(800),
});

function buildLiveContext(userId: string, hostelId: string, role: string): string {
  const user = db.users.find((u) => u.id === userId);
  const hostel = db.hostels.find((h) => h.id === hostelId);
  const todayDay = DAY_NAMES[new Date().getDay()];
  const todayMenu = db.messMenus.find((m) => m.hostelId === hostelId && m.dayOfWeek === todayDay);
  const notices = db.notices.filter((n) => n.hostelId === hostelId).slice(0, 3);
  const fees = db.feeRecords.filter((f) => f.studentId === userId);
  const pendingFees = fees.filter((f) => f.status !== 'PAID');
  const complaints = db.complaints.filter((c) => (role === 'STUDENT' ? c.studentId === userId : c.hostelId === hostelId)).slice(0, 4);
  const outpasses = db.outpasses.filter((o) => (role === 'STUDENT' ? o.studentId === userId : o.hostelId === hostelId)).slice(0, 3);

  return [
    `Hostel: ${hostel?.name ?? 'Aravali Residence'} (${hostel?.blockLabel ?? 'Block A'}), Curfew: ${hostel?.curfewTime ?? '22:30'}`,
    `User: ${user?.fullName ?? 'Resident'} | Role: ${role}`,
    todayMenu
      ? `Today's Menu (${todayDay}): Breakfast=${todayMenu.breakfast}; Lunch=${todayMenu.lunch}; Snacks=${todayMenu.snacks}; Dinner=${todayMenu.dinner}`
      : 'Today menu not set.',
    `Pending Fees for user: ${pendingFees.length ? pendingFees.map((f) => `${f.title} (₹${f.amount}, ${f.status}, due ${f.dueDate})`).join('; ') : 'None'}`,
    `Recent Complaints: ${complaints.length ? complaints.map((c) => `${c.title} [${c.status}]`).join('; ') : 'None'}`,
    `Recent Outpasses: ${outpasses.length ? outpasses.map((o) => `${o.destination} [${o.status}]`).join('; ') : 'None'}`,
    `Latest Notices: ${notices.map((n) => `${n.title} (${n.category})`).join('; ')}`,
  ].join('\n');
}

function smartLocalReply(query: string, context: {
  todayDay: DayOfWeek;
  menu?: { breakfast: string; lunch: string; snacks: string; dinner: string };
  pendingFees: Array<{ title: string; amount: number; status: string; dueDate: string }>;
  activeComplaints: Array<{ title: string; status: string; roomNumber: string }>;
  latestOutpass?: { destination: string; status: string; returnBy: string; wardenRemark: string | null };
  notices: Array<{ title: string; content: string; category: string }>;
  curfewTime: string;
  roomNumber: string | null;
  role: string;
}): string {
  const q = query.toLowerCase();

  if (q.includes('menu') || q.includes('food') || q.includes('mess') || q.includes('dinner') || q.includes('lunch') || q.includes('breakfast') || q.includes('snack')) {
    if (!context.menu) return 'Today’s mess menu has not been published yet. Please check the Mess Menu page.';
    return `Here is today’s (${context.todayDay}) menu at Aravali Mess:\n• Breakfast: ${context.menu.breakfast}\n• Lunch: ${context.menu.lunch}\n• Snacks: ${context.menu.snacks}\n• Dinner: ${context.menu.dinner}\n\nYou can also rate meals or read mess announcements from the Mess Menu tab.`;
  }

  if (q.includes('fee') || q.includes('pay') || q.includes('due') || q.includes('dues') || q.includes('rent')) {
    if (context.role !== 'STUDENT') {
      return 'Open the Fees & Payments section from the sidebar to review collected dues, issue new invoices, or track overdue hostel accounts.';
    }
    if (!context.pendingFees.length) {
      return 'You have zero pending hostel fees right now. All invoices are paid! You can download receipts in Fees & Payments.';
    }
    const total = context.pendingFees.reduce((s, f) => s + f.amount, 0);
    const lines = context.pendingFees
      .map((f) => `• ${f.title}: ₹${f.amount.toLocaleString('en-IN')} (${f.status}, due ${f.dueDate})`)
      .join('\n');
    return `You currently have ₹${total.toLocaleString('en-IN')} in pending dues:\n${lines}\n\nHead to Fees & Payments to complete checkout securely.`;
  }

  if (q.includes('outpass') || q.includes('leave') || q.includes('gate') || q.includes('face') || q.includes('entry') || q.includes('curfew')) {
    const outpassLine = context.latestOutpass
      ? `Your latest outpass to **${context.latestOutpass.destination}** is currently **${context.latestOutpass.status}**${context.latestOutpass.wardenRemark ? ` (${context.latestOutpass.wardenRemark})` : ''}.`
      : 'You do not have an active outpass request yet.';
    return `${outpassLine}\n\nHostel curfew is **${context.curfewTime}**. Gate entry uses **Face Recognition** — register your face under **Face Entry** so security can verify you. Without a recognized face match, entry is strictly blocked.`;
  }

  if (q.includes('complaint') || q.includes('repair') || q.includes('wifi') || q.includes('plumb') || q.includes('electr') || q.includes('maintenance')) {
    if (!context.activeComplaints.length) {
      return 'You have no open complaints right now. If something in your room needs attention, click Raise Complaint from the dashboard.';
    }
    const lines = context.activeComplaints
      .map((c) => `• ${c.title} (Room ${c.roomNumber}) — ${c.status.replace('_', ' ')}`)
      .join('\n');
    return `Here are your active maintenance tickets:\n${lines}\n\nYou can track updates and resolution notes on the Complaints page.`;
  }

  if (q.includes('notice') || q.includes('event') || q.includes('announcement')) {
    if (!context.notices.length) return 'No hostel notices are posted right now.';
    const lines = context.notices.map((n) => `• [${n.category}] ${n.title}: ${n.content}`).join('\n');
    return `Latest hostel notices:\n${lines}`;
  }

  if (q.includes('room')) {
    return context.roomNumber
      ? `You are assigned to Room **${context.roomNumber}** in Aravali Residence (Block A). Standard amenities include Wi-Fi, study desk, and wardrobe.`
      : 'No room is linked to this account. Reach out to the Warden or Super Admin for room allocation details.';
  }

  return `I’m your NIVASA Hostel Assistant. I can help you right away with:\n• Today’s mess menu & timings\n• Pending fees & payment status\n• Outpass status, Face ID entry & curfew (${context.curfewTime})\n• Maintenance complaints & ticket updates\n• Latest hostel notices & events\n\nTry asking: "What’s for dinner tonight?" or "Do I have pending fees?"`;
}

assistantRouter.post('/chat', requireAuth, async (req, res) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Enter a message to ask NIVASA Assistant.' });
    return;
  }

  const user = req.user!;
  const todayDay = DAY_NAMES[new Date().getDay()];
  const hostel = db.hostels.find((h) => h.id === user.hostelId);
  const todayMenu = db.messMenus.find((m) => m.hostelId === user.hostelId && m.dayOfWeek === todayDay);
  const pendingFees = db.feeRecords.filter((f) => f.studentId === user.id && f.status !== 'PAID');
  const activeComplaints = db.complaints.filter(
    (c) => (user.role === 'STUDENT' ? c.studentId === user.id : c.hostelId === user.hostelId) && !['RESOLVED', 'CLOSED'].includes(c.status)
  );
  const latestOutpass = db.outpasses
    .filter((o) => o.studentId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const notices = db.notices.filter((n) => n.hostelId === user.hostelId).slice(0, 3);

  // If external Gemini API key is configured on the server, use it with live hostel grounding!
  if (env.geminiApiKey) {
    try {
      const liveContext = buildLiveContext(user.id, user.hostelId, user.role);
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${env.aiModel}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `You are NIVASA Assistant, a friendly, concise hostel helpdesk AI. Answer strictly using the live hostel context below when referring to personal data.\n\nLIVE CONTEXT:\n${liveContext}\n\nUSER QUESTION: ${parsed.data.message}`,
                },
              ],
            },
          ],
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (aiText) {
          res.json({ reply: aiText, source: 'GEMINI_AI' });
          return;
        }
      }
    } catch {
      // Gracefully fall back to live-data local assistant
    }
  }

  const reply = smartLocalReply(parsed.data.message, {
    todayDay,
    menu: todayMenu,
    pendingFees,
    activeComplaints,
    latestOutpass,
    notices,
    curfewTime: hostel?.curfewTime ?? '22:30',
    roomNumber: user.roomNumber ?? null,
    role: user.role,
  });

  res.json({ reply, source: 'NIVASA_SMART_ENGINE' });
});
