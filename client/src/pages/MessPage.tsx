import { useEffect, useState, type FormEvent } from 'react';
import { Megaphone, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { Badge, Button, Card, Input, LoadingScreen, Modal, PageHeader, Select, Textarea } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../lib/api';
import { labelize, relativeTime } from '../lib/format';
import type { MessAnnouncement, MessFeedback, MessMenu } from '../types';

const TODAY_NAME = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()];

export default function MessPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [menus, setMenus] = useState<MessMenu[]>([]);
  const [announcements, setAnnouncements] = useState<MessAnnouncement[]>([]);
  const [feedback, setFeedback] = useState<MessFeedback[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [loading, setLoading] = useState(true);

  // Edit menu modal
  const [editing, setEditing] = useState<MessMenu | null>(null);

  // Feedback form
  const [mealType, setMealType] = useState<'BREAKFAST' | 'LUNCH' | 'SNACKS' | 'DINNER'>('LUNCH');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  // Announcement modal
  const [announceOpen, setAnnounceOpen] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annMsg, setAnnMsg] = useState('');

  const canManage = user && ['MESS_MANAGER', 'SUPER_ADMIN'].includes(user.role);

  const loadAll = async () => {
    try {
      const [m, a, f] = await Promise.all([
        apiRequest<{ menus: MessMenu[] }>('/api/mess/menus'),
        apiRequest<{ announcements: MessAnnouncement[] }>('/api/mess/announcements'),
        apiRequest<{ feedback: MessFeedback[]; averageRating: number }>('/api/mess/feedback'),
      ]);
      setMenus(m.menus);
      setAnnouncements(a.announcements);
      setFeedback(f.feedback);
      setAvgRating(f.averageRating);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load mess data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveMenu = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await apiRequest(`/api/mess/menus/${editing.dayOfWeek}`, {
        method: 'PUT',
        body: JSON.stringify({
          breakfast: editing.breakfast,
          lunch: editing.lunch,
          snacks: editing.snacks,
          dinner: editing.dinner,
        }),
      });
      showToast(`${editing.dayOfWeek} menu updated.`, 'success');
      setEditing(null);
      void loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save menu', 'error');
    }
  };

  const submitFeedback = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/mess/feedback', {
        method: 'POST',
        body: JSON.stringify({ mealType, rating, comment }),
      });
      showToast('Thanks for your meal feedback!', 'success');
      setComment('');
      void loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to submit feedback', 'error');
    }
  };

  const postAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/mess/announcements', {
        method: 'POST',
        body: JSON.stringify({ title: annTitle, message: annMsg }),
      });
      showToast('Mess announcement published to all students.', 'success');
      setAnnTitle('');
      setAnnMsg('');
      setAnnounceOpen(false);
      void loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to post announcement', 'error');
    }
  };

  const deleteAnnouncement = async (id: string) => {
    await apiRequest(`/api/mess/announcements/${id}`, { method: 'DELETE' });
    showToast('Announcement removed.', 'info');
    void loadAll();
  };

  if (loading) return <LoadingScreen />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mess Menu & Dining"
        description="Weekly meal schedules, live dining announcements, and student satisfaction ratings."
        actions={
          canManage && (
            <Button onClick={() => setAnnounceOpen(true)}>
              <Plus className="h-4 w-4" /> Post Announcement
            </Button>
          )
        }
      />

      {/* Announcements */}
      {announcements.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2">
          {announcements.map((a) => (
            <Card key={a.id} className="flex items-start gap-3 border-blue-100 bg-blue-50/40 p-4">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                <Megaphone className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-900">{a.title}</p>
                  <span className="text-[10px] text-slate-400">{relativeTime(a.createdAt)}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{a.message}</p>
              </div>
              {canManage && (
                <button
                  onClick={() => deleteAnnouncement(a.id)}
                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  aria-label="Delete announcement"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Weekly Schedule */}
      <div className="grid gap-4 md:grid-cols-2">
        {menus.map((menu) => {
          const isToday = menu.dayOfWeek === TODAY_NAME;
          return (
            <Card
              key={menu.id}
              className={`p-5 ${isToday ? 'ring-2 ring-blue-500/30 border-blue-200' : ''}`}
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">{menu.dayOfWeek}</h3>
                  {isToday && <Badge tone="indigo">Today</Badge>}
                </div>
                {canManage && (
                  <Button variant="ghost" size="sm" onClick={() => setEditing({ ...menu })}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                )}
              </div>
              <dl className="mt-3 space-y-2.5 text-xs">
                <div className="grid grid-cols-4 gap-2">
                  <dt className="font-medium text-slate-400">Breakfast</dt>
                  <dd className="col-span-3 text-slate-700">{menu.breakfast}</dd>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <dt className="font-medium text-slate-400">Lunch</dt>
                  <dd className="col-span-3 text-slate-700">{menu.lunch}</dd>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <dt className="font-medium text-slate-400">Snacks</dt>
                  <dd className="col-span-3 text-slate-700">{menu.snacks}</dd>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <dt className="font-medium text-slate-400">Dinner</dt>
                  <dd className="col-span-3 text-slate-700">{menu.dinner}</dd>
                </div>
              </dl>
            </Card>
          );
        })}
      </div>

      {/* Feedback Section */}
      <div className="grid gap-5 lg:grid-cols-12">
        {user?.role === 'STUDENT' && (
          <Card className="p-6 lg:col-span-5">
            <h2 className="text-sm font-semibold text-slate-900">Rate a Meal</h2>
            <p className="mt-0.5 text-xs text-slate-500">Help our mess team keep food fresh and tasty.</p>
            <form onSubmit={submitFeedback} className="mt-4 space-y-4">
              <Select
                label="Meal"
                value={mealType}
                onChange={(e) => setMealType(e.target.value as typeof mealType)}
              >
                <option value="BREAKFAST">Breakfast</option>
                <option value="LUNCH">Lunch</option>
                <option value="SNACKS">Snacks</option>
                <option value="DINNER">Dinner</option>
              </Select>
              <div>
                <span className="mb-1.5 block text-xs font-medium text-slate-700">Rating</span>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`rounded-lg border p-2 transition cursor-pointer ${
                        star <= rating
                          ? 'border-amber-300 bg-amber-50 text-amber-500'
                          : 'border-slate-200 text-slate-300 hover:text-slate-400'
                      }`}
                    >
                      <Star className={`h-4 w-4 ${star <= rating ? 'fill-amber-400' : ''}`} />
                    </button>
                  ))}
                </div>
              </div>
              <Textarea
                label="Comment"
                placeholder="Share what you liked or what can improve…"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
              />
              <Button type="submit" className="w-full">Submit Feedback</Button>
            </form>
          </Card>
        )}

        <Card className={`p-6 ${user?.role === 'STUDENT' ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                {user?.role === 'STUDENT' ? 'Your Recent Feedback' : 'Student Feedback Inbox'}
              </h2>
              <p className="text-xs text-slate-500">Hostel average rating: {avgRating} / 5</p>
            </div>
            <Badge tone="amber">
              <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> {avgRating}
            </Badge>
          </div>
          <div className="mt-4 space-y-2.5">
            {feedback.map((fb) => (
              <div key={fb.id} className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900">
                    {fb.studentName} <span className="font-normal text-slate-400">({fb.rollNumber})</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge tone={fb.rating >= 4 ? 'emerald' : fb.rating === 3 ? 'amber' : 'rose'}>
                      {fb.rating}/5 · {labelize(fb.mealType)}
                    </Badge>
                    <span className="text-[10px] text-slate-400">{relativeTime(fb.createdAt)}</span>
                  </div>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{fb.comment}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Edit Menu Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? `Edit ${editing.dayOfWeek} Menu` : ''}
        subtitle="Changes go live immediately for all hostel residents."
      >
        {editing && (
          <form onSubmit={saveMenu} className="space-y-3.5">
            <Input
              label="Breakfast"
              value={editing.breakfast}
              onChange={(e) => setEditing({ ...editing, breakfast: e.target.value })}
              required
            />
            <Input
              label="Lunch"
              value={editing.lunch}
              onChange={(e) => setEditing({ ...editing, lunch: e.target.value })}
              required
            />
            <Input
              label="Snacks"
              value={editing.snacks}
              onChange={(e) => setEditing({ ...editing, snacks: e.target.value })}
              required
            />
            <Input
              label="Dinner"
              value={editing.dinner}
              onChange={(e) => setEditing({ ...editing, dinner: e.target.value })}
              required
            />
            <Button type="submit" className="w-full">Save Menu</Button>
          </form>
        )}
      </Modal>

      {/* Post Announcement Modal */}
      <Modal
        open={announceOpen}
        onClose={() => setAnnounceOpen(false)}
        title="Post Mess Announcement"
        subtitle="Students receive an in-app notification right away."
      >
        <form onSubmit={postAnnouncement} className="space-y-4">
          <Input
            label="Title"
            placeholder="e.g. Special Dinner This Friday"
            value={annTitle}
            onChange={(e) => setAnnTitle(e.target.value)}
            required
          />
          <Textarea
            label="Message"
            placeholder="Share updated timings or special counter details…"
            value={annMsg}
            onChange={(e) => setAnnMsg(e.target.value)}
            required
          />
          <Button type="submit" className="w-full">Publish Announcement</Button>
        </form>
      </Modal>
    </div>
  );
}
