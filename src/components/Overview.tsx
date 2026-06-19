import React from 'react';
import { Heart, Calendar, MapPin, IndianRupee, Edit2, Check, X } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';

export default function Overview() {
  const { wedding, updateWedding } = useWedding();
  const [editing, setEditing] = React.useState(false);
  const [form, setForm] = React.useState({
    bride_name: '',
    groom_name: '',
    wedding_date: '',
    venue: '',
    total_budget: 0,
    notes: '',
  });

  React.useEffect(() => {
    if (wedding) {
      setForm({
        bride_name: wedding.bride_name,
        groom_name: wedding.groom_name,
        wedding_date: wedding.wedding_date || '',
        venue: wedding.venue,
        total_budget: wedding.total_budget,
        notes: wedding.notes,
      });
    }
  }, [wedding]);

  async function save() {
    await updateWedding(form);
    setEditing(false);
  }

  function daysUntilWedding() {
    if (!wedding?.wedding_date) return null;
    const diff = Math.ceil((new Date(wedding.wedding_date).getTime() - Date.now()) / 86400000);
    return diff;
  }

  const days = daysUntilWedding();
  const coupleName = wedding?.bride_name && wedding?.groom_name
    ? `${wedding.bride_name} & ${wedding.groom_name}`
    : 'Your Wedding';

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 p-8 text-white shadow-xl">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 right-4 w-64 h-64 rounded-full border-4 border-white" />
          <div className="absolute -bottom-8 -left-8 w-48 h-48 rounded-full border-4 border-white" />
        </div>
        <div className="relative flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Heart className="w-5 h-5 fill-white" />
              <span className="text-pink-100 text-sm font-medium uppercase tracking-widest">Wedding Planner</span>
            </div>
            <h1 className="text-3xl font-bold mb-1">{coupleName}</h1>
            {wedding?.venue && (
              <div className="flex items-center gap-1.5 text-pink-100 mt-2">
                <MapPin className="w-4 h-4" />
                <span>{wedding.venue}</span>
              </div>
            )}
            {wedding?.wedding_date && (
              <div className="flex items-center gap-1.5 text-pink-100 mt-1">
                <Calendar className="w-4 h-4" />
                <span>{new Date(wedding.wedding_date).toLocaleDateString('en-IN', { dateStyle: 'long' })}</span>
              </div>
            )}
          </div>
          {days !== null && (
            <div className="text-center bg-white/20 backdrop-blur rounded-xl px-5 py-3">
              <div className="text-4xl font-bold">{days > 0 ? days : 0}</div>
              <div className="text-sm text-pink-100">{days > 0 ? 'days to go' : days === 0 ? 'Today!' : 'days ago'}</div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">Wedding Details</h2>
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-2 text-sm text-rose-500 hover:text-rose-600 font-medium transition-colors"
            >
              <Edit2 className="w-4 h-4" /> Edit
            </button>
          ) : (
            <div className="flex gap-2">
              <button onClick={save} className="flex items-center gap-1.5 text-sm bg-rose-500 text-white px-3 py-1.5 rounded-lg hover:bg-rose-600 transition-colors">
                <Check className="w-3.5 h-3.5" /> Save
              </button>
              <button onClick={() => setEditing(false)} className="flex items-center gap-1.5 text-sm border border-gray-200 text-gray-500 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors">
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
            </div>
          )}
        </div>

        {editing ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: "Bride's Name", key: 'bride_name', type: 'text' },
              { label: "Groom's Name", key: 'groom_name', type: 'text' },
              { label: 'Wedding Date', key: 'wedding_date', type: 'date' },
              { label: 'Venue', key: 'venue', type: 'text' },
              { label: 'Total Budget (₹)', key: 'total_budget', type: 'number' },
            ].map(({ label, key, type }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
                <input
                  type={type}
                  value={(form as Record<string, unknown>)[key] as string}
                  onChange={e => setForm(f => ({ ...f, [key]: type === 'number' ? +e.target.value : e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-rose-300 focus:border-rose-400 outline-none transition"
                />
              </div>
            ))}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Notes</label>
              <textarea
                value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-rose-300 focus:border-rose-400 outline-none transition resize-none"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Detail label="Bride" value={wedding?.bride_name || '—'} />
            <Detail label="Groom" value={wedding?.groom_name || '—'} />
            <Detail label="Venue" value={wedding?.venue || '—'} />
            <Detail label="Date" value={wedding?.wedding_date ? new Date(wedding.wedding_date).toLocaleDateString('en-IN') : '—'} />
            <Detail
              label="Budget"
              value={wedding?.total_budget ? `₹${wedding.total_budget.toLocaleString('en-IN')}` : '—'}
              icon={<IndianRupee className="w-3.5 h-3.5 text-green-500" />}
            />
            {wedding?.notes && <Detail label="Notes" value={wedding.notes} className="col-span-2 md:col-span-3" />}
          </div>
        )}
      </div>
    </div>
  );
}

function Detail({ label, value, icon, className = '' }: { label: string; value: string; icon?: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-gray-50 rounded-xl p-3 ${className}`}>
      <div className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-0.5">{label}</div>
      <div className="flex items-center gap-1 text-sm font-semibold text-gray-700">
        {icon}{value}
      </div>
    </div>
  );
}
