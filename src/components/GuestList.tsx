import React, { useState, useEffect } from 'react';
import { Users, Plus, Trash2, Check, X, Phone, Mail } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useWedding } from '../context/WeddingContext';
import type { Guest } from '../lib/types';

const RSVP_COLORS = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-green-100 text-green-700',
  declined: 'bg-red-100 text-red-700',
};

export default function GuestList() {
  const { wedding } = useWedding();
  const [guests, setGuests] = useState<Guest[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', meal_preference: '', rsvp_status: 'pending' as Guest['rsvp_status'] });
  const [filter, setFilter] = useState<'all' | Guest['rsvp_status']>('all');

  useEffect(() => { if (wedding) load(); }, [wedding]);

  async function load() {
    const { data } = await supabase.from('guests').select('*').eq('wedding_id', wedding!.id).order('created_at', { ascending: false });
    if (data) setGuests(data);
  }

  async function add() {
    if (!form.name.trim()) return;
    await supabase.from('guests').insert({ ...form, wedding_id: wedding!.id });
    setForm({ name: '', email: '', phone: '', meal_preference: '', rsvp_status: 'pending' });
    setShowForm(false);
    load();
  }

  async function updateRSVP(id: string, rsvp_status: Guest['rsvp_status']) {
    await supabase.from('guests').update({ rsvp_status }).eq('id', id);
    load();
  }

  async function remove(id: string) {
    await supabase.from('guests').delete().eq('id', id);
    load();
  }

  const filtered = filter === 'all' ? guests : guests.filter(g => g.rsvp_status === filter);
  const counts = { all: guests.length, confirmed: guests.filter(g => g.rsvp_status === 'confirmed').length, pending: guests.filter(g => g.rsvp_status === 'pending').length, declined: guests.filter(g => g.rsvp_status === 'declined').length };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Guest List</h2>
          <p className="text-sm text-gray-500 mt-0.5">{counts.all} total · {counts.confirmed} confirmed · {counts.pending} pending</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors">
          <Plus className="w-4 h-4" /> Add Guest
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {(['all', 'confirmed', 'pending', 'declined'] as const).map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${filter === s ? 'bg-rose-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {s} ({counts[s]})
          </button>
        ))}
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl border border-rose-100 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-700 mb-4">New Guest</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { label: 'Full Name *', key: 'name', type: 'text', placeholder: 'Guest full name' },
              { label: 'Email', key: 'email', type: 'email', placeholder: 'email@example.com' },
              { label: 'Phone', key: 'phone', type: 'text', placeholder: '+91 XXXXX XXXXX' },
              { label: 'Meal Preference', key: 'meal_preference', type: 'text', placeholder: 'Veg, Halal, etc.' },
            ].map(({ label, key, type, placeholder }) => (
              <div key={key}>
                <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
                <input type={type} placeholder={placeholder}
                  value={(form as Record<string, string>)[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition" />
              </div>
            ))}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">RSVP Status</label>
              <select value={form.rsvp_status} onChange={e => setForm(f => ({ ...f, rsvp_status: e.target.value as Guest['rsvp_status'] }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition">
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="declined">Declined</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={add} className="flex items-center gap-1.5 bg-rose-500 hover:bg-rose-600 text-white text-sm px-4 py-2 rounded-lg transition-colors">
              <Check className="w-3.5 h-3.5" /> Add Guest
            </button>
            <button onClick={() => setShowForm(false)} className="flex items-center gap-1.5 border border-gray-200 text-gray-500 text-sm px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p className="text-sm">No guests yet. Start adding your guest list!</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
          <div className="divide-y divide-gray-50">
            {filtered.map(guest => (
              <div key={guest.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors group">
                <div className="w-9 h-9 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 font-semibold text-sm flex-shrink-0">
                  {guest.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-800 text-sm truncate">{guest.name}</div>
                  <div className="flex items-center gap-3 mt-0.5">
                    {guest.phone && <span className="flex items-center gap-1 text-xs text-gray-400"><Phone className="w-3 h-3" />{guest.phone}</span>}
                    {guest.email && <span className="flex items-center gap-1 text-xs text-gray-400"><Mail className="w-3 h-3" />{guest.email}</span>}
                    {guest.meal_preference && <span className="text-xs text-gray-400">{guest.meal_preference}</span>}
                  </div>
                </div>
                <select value={guest.rsvp_status} onChange={e => updateRSVP(guest.id, e.target.value as Guest['rsvp_status'])}
                  className={`text-xs font-medium px-2.5 py-1 rounded-full border-0 cursor-pointer outline-none ${RSVP_COLORS[guest.rsvp_status]}`}>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="declined">Declined</option>
                </select>
                <button onClick={() => remove(guest.id)} className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-300 hover:text-red-400 rounded-lg transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
