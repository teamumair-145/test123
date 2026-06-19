import React, { useState, useEffect } from 'react';
import { CheckSquare, Plus, Trash2, Check, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useWedding } from '../context/WeddingContext';
import type { Task } from '../lib/types';

const PRIORITY_STYLES = {
  high: 'bg-red-100 text-red-600',
  medium: 'bg-amber-100 text-amber-600',
  low: 'bg-blue-100 text-blue-600',
};

const CATEGORIES = ['Venue', 'Catering', 'Decoration', 'Attire', 'Photography', 'Music', 'Invitations', 'Legal', 'Honeymoon', 'General'];

export default function Checklist() {
  const { wedding } = useWedding();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', due_date: '', priority: 'medium' as Task['priority'], category: 'General' });
  const [filterCat, setFilterCat] = useState('All');

  useEffect(() => { if (wedding) load(); }, [wedding]);

  async function load() {
    const { data } = await supabase.from('tasks').select('*').eq('wedding_id', wedding!.id).order('created_at', { ascending: false });
    if (data) setTasks(data);
  }

  async function add() {
    if (!form.title.trim()) return;
    await supabase.from('tasks').insert({ ...form, wedding_id: wedding!.id });
    setForm({ title: '', due_date: '', priority: 'medium', category: 'General' });
    setShowForm(false);
    load();
  }

  async function toggle(id: string, completed: boolean) {
    await supabase.from('tasks').update({ completed }).eq('id', id);
    load();
  }

  async function remove(id: string) {
    await supabase.from('tasks').delete().eq('id', id);
    load();
  }

  const categories = ['All', ...CATEGORIES.filter(c => tasks.some(t => t.category === c))];
  const filtered = filterCat === 'All' ? tasks : tasks.filter(t => t.category === filterCat);
  const done = tasks.filter(t => t.completed).length;
  const progress = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Wedding Checklist</h2>
          <p className="text-sm text-gray-500 mt-0.5">{done} of {tasks.length} tasks done</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors">
          <Plus className="w-4 h-4" /> Add Task
        </button>
      </div>

      {tasks.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Overall Progress</span>
            <span className="text-sm font-bold text-rose-500">{progress}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2.5">
            <div className="bg-gradient-to-r from-rose-400 to-pink-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {showForm && (
        <div className="bg-white rounded-2xl border border-rose-100 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-700 mb-4">New Task</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-gray-500 mb-1">Task Title *</label>
              <input type="text" placeholder="What needs to be done?" value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Due Date</label>
              <input type="date" value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Priority</label>
              <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value as Task['priority'] }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition">
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-300 outline-none transition">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={add} className="flex items-center gap-1.5 bg-rose-500 hover:bg-rose-600 text-white text-sm px-4 py-2 rounded-lg transition-colors">
              <Check className="w-3.5 h-3.5" /> Add Task
            </button>
            <button onClick={() => setShowForm(false)} className="flex items-center gap-1.5 border border-gray-200 text-gray-500 text-sm px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
          </div>
        </div>
      )}

      {categories.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {categories.map(c => (
            <button key={c} onClick={() => setFilterCat(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterCat === c ? 'bg-rose-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              {c}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <CheckSquare className="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p className="text-sm">No tasks yet. Add your first wedding task!</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
          <div className="divide-y divide-gray-50">
            {filtered.map(task => (
              <div key={task.id} className={`flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors group ${task.completed ? 'opacity-60' : ''}`}>
                <button onClick={() => toggle(task.id, !task.completed)}
                  className={`w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all ${task.completed ? 'bg-rose-500 border-rose-500' : 'border-gray-300 hover:border-rose-400'}`}>
                  {task.completed && <Check className="w-3 h-3 text-white" />}
                </button>
                <div className="flex-1 min-w-0">
                  <span className={`text-sm font-medium ${task.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>{task.title}</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${PRIORITY_STYLES[task.priority]}`}>{task.priority}</span>
                    <span className="text-xs text-gray-400">{task.category}</span>
                    {task.due_date && <span className="text-xs text-gray-400">{new Date(task.due_date).toLocaleDateString('en-IN')}</span>}
                  </div>
                </div>
                <button onClick={() => remove(task.id)} className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-300 hover:text-red-400 rounded-lg transition-all">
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
