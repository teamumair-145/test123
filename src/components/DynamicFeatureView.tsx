import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Check, X, Edit2, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useWedding } from '../context/WeddingContext';
import type { DynamicFeature, FeatureField } from '../lib/types';
import * as LucideIcons from 'lucide-react';

interface Props {
  feature: DynamicFeature;
}

type RowData = Record<string, unknown>;

function getIcon(name: string) {
  const icons = LucideIcons as Record<string, React.ComponentType<{ className?: string }>>;
  return icons[name] || icons['Star'];
}

export default function DynamicFeatureView({ feature }: Props) {
  const { wedding } = useWedding();
  const [rows, setRows] = useState<RowData[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<RowData>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const config = feature.config;
  const Icon = getIcon(config.icon);

  useEffect(() => { if (wedding) loadRows(); }, [wedding, feature.feature_key]);

  async function loadRows() {
    const { data } = await supabase
      .from('dynamic_feature_data')
      .select('*')
      .eq('wedding_id', wedding!.id)
      .eq('feature_key', feature.feature_key)
      .order('created_at', { ascending: false });
    if (data) setRows(data.map(d => ({ ...d.data, _id: d.id })));
  }

  function initForm() {
    const init: RowData = {};
    config.fields.forEach(f => {
      if (f.type === 'boolean') init[f.key] = false;
      else if (f.type === 'number') init[f.key] = '';
      else init[f.key] = '';
    });
    setForm(init);
  }

  function openAdd() { initForm(); setEditingId(null); setShowForm(true); }

  async function save() {
    const payload = { ...form };
    delete payload._id;

    if (editingId) {
      await supabase.from('dynamic_feature_data').update({ data: payload, updated_at: new Date().toISOString() }).eq('id', editingId);
    } else {
      await supabase.from('dynamic_feature_data').insert({ wedding_id: wedding!.id, feature_key: feature.feature_key, data: payload });
    }
    setShowForm(false);
    setEditingId(null);
    loadRows();
  }

  async function remove(id: string) {
    await supabase.from('dynamic_feature_data').delete().eq('id', id);
    loadRows();
  }

  function openEdit(row: RowData) {
    const { _id, ...rest } = row;
    setForm(rest);
    setEditingId(_id as string);
    setShowForm(true);
  }

  function renderField(field: FeatureField) {
    const val = form[field.key];
    const baseClass = 'w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 outline-none transition';
    const focusColor = 'focus:ring-rose-300 focus:border-rose-400';

    if (field.type === 'select' && field.options) {
      return (
        <select value={val as string || ''} onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
          className={`${baseClass} ${focusColor}`}>
          <option value="">Select...</option>
          {field.options.map(o => <option key={o}>{o}</option>)}
        </select>
      );
    }
    if (field.type === 'textarea') {
      return (
        <textarea value={val as string || ''} onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
          placeholder={field.placeholder} rows={2}
          className={`${baseClass} ${focusColor} resize-none`} />
      );
    }
    if (field.type === 'boolean') {
      return (
        <label className="flex items-center gap-2 cursor-pointer">
          <div className={`w-10 h-5 rounded-full transition-colors relative ${val ? 'bg-rose-500' : 'bg-gray-200'}`}
            onClick={() => setForm(f => ({ ...f, [field.key]: !val }))}>
            <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${val ? 'translate-x-5' : ''}`} />
          </div>
          <span className="text-sm text-gray-600">{val ? 'Yes' : 'No'}</span>
        </label>
      );
    }
    return (
      <input type={field.type === 'color' ? 'color' : field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : 'text'}
        value={val as string || ''} onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
        placeholder={field.placeholder}
        className={`${baseClass} ${focusColor}`} />
    );
  }

  function renderCellValue(field: FeatureField, val: unknown) {
    if (val === null || val === undefined || val === '') return <span className="text-gray-300">—</span>;
    if (field.type === 'boolean') return val ? <span className="text-green-600 text-xs font-medium">Yes</span> : <span className="text-gray-400 text-xs">No</span>;
    if (field.type === 'date') return <span className="text-xs">{new Date(val as string).toLocaleDateString('en-IN')}</span>;
    if (field.type === 'number') return <span className="text-xs font-medium">{Number(val).toLocaleString('en-IN')}</span>;
    return <span className="text-xs truncate max-w-[120px]">{String(val)}</span>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ backgroundColor: config.color + '20' }}>
            <Icon className="w-5 h-5" style={{ color: config.color }} />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">{config.name}</h2>
            <p className="text-sm text-gray-500">{config.description}</p>
          </div>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors">
          <Plus className="w-4 h-4" /> Add Entry
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl border border-rose-100 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-700 mb-4">{editingId ? 'Edit' : 'New'} {config.name} Entry</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {config.fields.map(field => (
              <div key={field.key} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  {field.label} {field.required && <span className="text-rose-400">*</span>}
                </label>
                {renderField(field)}
              </div>
            ))}
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={save} className="flex items-center gap-1.5 bg-rose-500 hover:bg-rose-600 text-white text-sm px-4 py-2 rounded-lg transition-colors">
              <Check className="w-3.5 h-3.5" /> {editingId ? 'Update' : 'Add'} Entry
            </button>
            <button onClick={() => { setShowForm(false); setEditingId(null); }} className="flex items-center gap-1.5 border border-gray-200 text-gray-500 text-sm px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
          </div>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="text-center py-12 text-gray-400 bg-white rounded-2xl border border-gray-100">
          <Icon className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No entries yet. Click "Add Entry" to get started!</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {config.columns.map(col => (
                    <th key={col.key} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3 whitespace-nowrap">
                      {col.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {rows.map(row => {
                  const fieldMap = Object.fromEntries(config.fields.map(f => [f.key, f]));
                  return (
                    <tr key={row._id as string} className="hover:bg-gray-50 transition-colors group">
                      {config.columns.map(col => (
                        <td key={col.key} className="px-4 py-3">
                          {renderCellValue(fieldMap[col.key] || { key: col.key, label: col.label, type: 'text' }, row[col.key])}
                        </td>
                      ))}
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openEdit(row)} className="p-1.5 text-gray-400 hover:text-blue-500 rounded-lg transition-colors">
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => remove(row._id as string)} className="p-1.5 text-gray-400 hover:text-red-400 rounded-lg transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-100 text-xs text-gray-400">
            {rows.length} {rows.length === 1 ? 'entry' : 'entries'}
          </div>
        </div>
      )}
    </div>
  );
}
