import React, { useState, useEffect } from 'react';
import { IndianRupee, Plus, Trash2, Check, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useWedding } from '../context/WeddingContext';
import type { BudgetItem } from '../lib/types';

const CATEGORIES = ['Venue', 'Catering', 'Decoration', 'Photography', 'Videography', 'Attire', 'Jewelry', 'Music & DJ', 'Flowers', 'Invitations', 'Transportation', 'Honeymoon', 'Gifts', 'Hair & Makeup', 'Other'];

export default function Budget() {
  const { wedding } = useWedding();
  const [items, setItems] = useState<BudgetItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ category: 'Venue', item_name: '', estimated_cost: 0, actual_cost: '', vendor_name: '' });

  useEffect(() => { if (wedding) load(); }, [wedding]);

  async function load() {
    const { data } = await supabase.from('budget_items').select('*').eq('wedding_id', wedding!.id).order('category');
    if (data) setItems(data);
  }

  async function add() {
    if (!form.item_name.trim()) return;
    await supabase.from('budget_items').insert({
      ...form,
      actual_cost: form.actual_cost ? +form.actual_cost : null,
      wedding_id: wedding!.id,
    });
    setForm({ category: 'Venue', item_name: '', estimated_cost: 0, actual_cost: '', vendor_name: '' });
    setShowForm(false);
    load();
  }

  async function togglePaid(id: string, paid: boolean) {
    await supabase.from('budget_items').update({ paid }).eq('id', id);
    load();
  }

  async function remove(id: string) {
    await supabase.from('budget_items').delete().eq('id', id);
    load();
  }

  const totalEstimated = items.reduce((s, i) => s + i.estimated_cost, 0);
  const totalActual = items.reduce((s, i) => s + (i.actual_cost ?? i.estimated_cost), 0);
  const totalPaid = items.filter(i => i.paid).reduce((s, i) => s + (i.actual_cost ?? i.estimated_cost), 0);
  const budgetLimit = wedding?.total_budget || 0;
  const overBudget = totalActual > budgetLimit && budgetLimit > 0;

  const grouped = CATEGORIES.reduce<Record<string, BudgetItem[]>>((acc, cat) => {
    const catItems = items.filter(i => i.category === cat);
    if (catItems.length) acc[cat] = catItems;
    return acc;
  }, {});

  function fmt(n: number) { return '₹' + n.toLocaleString('en-IN'); }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Budget Tracker</h2>
          <p className="text-sm text-gray-500 mt-0.5">{items.length} items · {fmt(totalPaid)} paid</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors">
          <Plus className="w-4 h-4" /> Add Item
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Budget', value: fmt(budgetLimit), accent: 'text-gray-700', sub: 'from wedding details' },
          { label: 'Estimated', value: fmt(totalEstimated), accent: 'text-blue-600', sub: 'all items' },
          { label: 'Actual Spend', value: fmt(totalActual), accent: overBudget ? 'text-red-500' : 'text-green-600', sub: overBudget ? 'over budget!' : 'on track' },
          { label: 'Still to Pay', value: fmt(totalActual - totalPaid), accent: 'text-amber-600', sub: 'remaining' },
        ].map(({ label, value, accent, sub }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
            <div className="text-xs text-gray-400 mb-1">{label}</div>
            <div className={`text-lg font-bold ${accent}`}>{value}</div>
            <div className="text-xs text-gray-400 mt-0.5">{sub}</div>
          </div>
        ))}
      </div>

      {budgetLimit > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-500 font-medium">Budget used</span>
            <span className={`font-bold ${overBudget ? 'text-red-500' : 'text-green-600'}`}>{Math.round((totalActual / budgetLimit) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2.5">
            <div className={`h-2.5 rounded-full transition-all ${overBudget ? 'bg-red-400' : 'bg-gradient-to-r from-green-400 to-emerald-500'}`}
              style={{ width: `${Math.min((totalActual / budgetLimit) * 100, 100)}%` }} />
          </div>
        </div>
      )}

      {showForm && (
        <div className="bg-white rounded-2xl border border-rose-100 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-700 mb-4">New Budget Item</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Item Name *</label>
              <input type="text" placeholder="e.g. Bridal Lehenga" value={form.item_name}
                onChange={e => setForm(f => ({ ...f, item_name: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Estimated Cost (₹)</label>
              <input type="number" placeholder="0" value={form.estimated_cost}
                onChange={e => setForm(f => ({ ...f, estimated_cost: +e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Actual Cost (₹)</label>
              <input type="number" placeholder="Leave empty if unknown" value={form.actual_cost}
                onChange={e => setForm(f => ({ ...f, actual_cost: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Vendor</label>
              <input type="text" placeholder="Vendor / shop name" value={form.vendor_name}
                onChange={e => setForm(f => ({ ...f, vendor_name: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition" />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={add} className="flex items-center gap-1.5 bg-rose-500 hover:bg-rose-600 text-white text-sm px-4 py-2 rounded-lg transition-colors">
              <Check className="w-3.5 h-3.5" /> Add Item
            </button>
            <button onClick={() => setShowForm(false)} className="flex items-center gap-1.5 border border-gray-200 text-gray-500 text-sm px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
          </div>
        </div>
      )}

      {Object.keys(grouped).length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <IndianRupee className="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p className="text-sm">No budget items yet. Start tracking your wedding expenses!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {Object.entries(grouped).map(([cat, catItems]) => (
            <div key={cat} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
              <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-600">{cat}</span>
                <span className="text-xs text-gray-400">{fmt(catItems.reduce((s, i) => s + i.estimated_cost, 0))} estimated</span>
              </div>
              <div className="divide-y divide-gray-50">
                {catItems.map(item => (
                  <div key={item.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors group">
                    <button onClick={() => togglePaid(item.id, !item.paid)}
                      className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-all ${item.paid ? 'bg-green-500 border-green-500' : 'border-gray-300 hover:border-green-400'}`}>
                      {item.paid && <Check className="w-2.5 h-2.5 text-white" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <span className={`text-sm ${item.paid ? 'line-through text-gray-400' : 'text-gray-700'}`}>{item.item_name}</span>
                      {item.vendor_name && <span className="text-xs text-gray-400 ml-2">· {item.vendor_name}</span>}
                    </div>
                    <div className="text-right flex-shrink-0">
                      {item.actual_cost != null && item.actual_cost !== item.estimated_cost && (
                        <div className="text-xs text-gray-400 line-through">{fmt(item.estimated_cost)}</div>
                      )}
                      <div className={`text-sm font-semibold ${item.paid ? 'text-green-600' : 'text-gray-700'}`}>
                        {fmt(item.actual_cost ?? item.estimated_cost)}
                      </div>
                    </div>
                    <button onClick={() => remove(item.id)} className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-300 hover:text-red-400 rounded-lg transition-all">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
