import React, { useState, useEffect } from 'react';
import { Briefcase, Plus, Trash2, Check, X, Phone, Mail } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useWedding } from '../context/WeddingContext';
import type { Vendor } from '../lib/types';

const CATEGORIES = ['Venue', 'Caterer', 'Photographer', 'Videographer', 'Decorator', 'Florist', 'DJ / Music', 'Makeup Artist', 'Mehndi Artist', 'Wedding Planner', 'Transport', 'Priest / Qazi', 'Tent / Marquee', 'Other'];

export default function Vendors() {
  const { wedding } = useWedding();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ category: 'Venue', name: '', contact_name: '', phone: '', email: '', amount: '', notes: '' });

  useEffect(() => { if (wedding) load(); }, [wedding]);

  async function load() {
    const { data } = await supabase.from('vendors').select('*').eq('wedding_id', wedding!.id).order('category');
    if (data) setVendors(data);
  }

  async function add() {
    if (!form.name.trim()) return;
    await supabase.from('vendors').insert({
      ...form,
      amount: form.amount ? +form.amount : null,
      wedding_id: wedding!.id,
    });
    setForm({ category: 'Venue', name: '', contact_name: '', phone: '', email: '', amount: '', notes: '' });
    setShowForm(false);
    load();
  }

  async function toggleContract(id: string, contract_signed: boolean) {
    await supabase.from('vendors').update({ contract_signed }).eq('id', id);
    load();
  }

  async function remove(id: string) {
    await supabase.from('vendors').delete().eq('id', id);
    load();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Vendors</h2>
          <p className="text-sm text-gray-500 mt-0.5">{vendors.length} vendors · {vendors.filter(v => v.contract_signed).length} contracts signed</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors">
          <Plus className="w-4 h-4" /> Add Vendor
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl border border-rose-100 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-700 mb-4">New Vendor</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Business Name *</label>
              <input type="text" placeholder="Vendor / company name" value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Contact Person</label>
              <input type="text" placeholder="Name" value={form.contact_name}
                onChange={e => setForm(f => ({ ...f, contact_name: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Phone</label>
              <input type="text" placeholder="+91 XXXXX XXXXX" value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Email</label>
              <input type="email" placeholder="vendor@email.com" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Amount (₹)</label>
              <input type="number" placeholder="Contract amount" value={form.amount}
                onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-gray-500 mb-1">Notes</label>
              <textarea placeholder="Package details, special requirements..." value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition resize-none" />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={add} className="flex items-center gap-1.5 bg-rose-500 hover:bg-rose-600 text-white text-sm px-4 py-2 rounded-lg transition-colors">
              <Check className="w-3.5 h-3.5" /> Add Vendor
            </button>
            <button onClick={() => setShowForm(false)} className="flex items-center gap-1.5 border border-gray-200 text-gray-500 text-sm px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
          </div>
        </div>
      )}

      {vendors.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <Briefcase className="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p className="text-sm">No vendors yet. Add your wedding vendors and suppliers!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {vendors.map(vendor => (
            <div key={vendor.id} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-shadow group">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="text-xs font-semibold text-rose-500 uppercase tracking-wide">{vendor.category}</div>
                  <div className="font-semibold text-gray-800 mt-0.5">{vendor.name}</div>
                  {vendor.contact_name && <div className="text-sm text-gray-500">{vendor.contact_name}</div>}
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => toggleContract(vendor.id, !vendor.contract_signed)}
                    className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${vendor.contract_signed ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500 hover:bg-green-50 hover:text-green-600'}`}>
                    {vendor.contract_signed ? '✓ Signed' : 'No Contract'}
                  </button>
                  <button onClick={() => remove(vendor.id)} className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-400 rounded transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                {vendor.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{vendor.phone}</span>}
                {vendor.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{vendor.email}</span>}
                {vendor.amount && <span className="font-semibold text-gray-700">₹{Number(vendor.amount).toLocaleString('en-IN')}</span>}
              </div>
              {vendor.notes && <div className="mt-2 text-xs text-gray-400 bg-gray-50 rounded-lg px-2.5 py-1.5">{vendor.notes}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
