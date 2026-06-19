import React, { useState, useEffect } from 'react';
import { Sparkles, Send, Loader2, X, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useWedding } from '../context/WeddingContext';
import type { FeatureConfig } from '../lib/types';

interface Props {
  onFeatureAdded: () => void;
  onClose: () => void;
}

const SUGGESTIONS = [
  'I want to track VIP guests with special perks',
  'Add a seating chart to organize tables',
  'I need a honeymoon trip planner',
  'Add mehndi ceremony management',
  'I want to manage wedding photo shot list',
  'Track gifts and send thank you notes',
  'Plan the ceremony timeline schedule',
  'Manage outfits and attire for all ceremonies',
  'Create a music playlist for each event',
  'RSVP tracker with invitation management',
];

export default function EnhanceApp({ onFeatureAdded, onClose }: Props) {
  const { wedding } = useWedding();
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error' | 'exists'>('idle');
  const [addedFeature, setAddedFeature] = useState<FeatureConfig | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  async function enhance() {
    if (!prompt.trim() || !wedding) return;
    setLoading(true);
    setStatus('idle');
    setErrorMsg('');

    try {
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/enhance-app`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({ prompt }),
        }
      );

      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const { feature, error } = await res.json();
      if (error) throw new Error(error);

      const { error: dbErr } = await supabase.from('dynamic_features').insert({
        wedding_id: wedding.id,
        feature_key: feature.key,
        feature_name: feature.name,
        description: feature.description,
        icon: feature.icon,
        config: feature,
      });

      if (dbErr) {
        if (dbErr.code === '23505') {
          setStatus('exists');
        } else {
          throw new Error(dbErr.message);
        }
      } else {
        setAddedFeature(feature);
        setStatus('success');
        onFeatureAdded();
      }
    } catch (err) {
      setErrorMsg((err as Error).message);
      setStatus('error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-800">Enhance Your App</h2>
                <p className="text-xs text-gray-500">Describe a feature to add it instantly</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {status === 'idle' && (
            <>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-600 mb-2">What feature do you want to add?</label>
                <textarea
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && e.metaKey) enhance(); }}
                  placeholder="e.g. I want to add a VIP guest feature to manage celebrity guests with special accommodations..."
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-rose-300 focus:border-rose-400 outline-none transition resize-none"
                />
              </div>

              <div className="mb-5">
                <p className="text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">Quick suggestions</p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map(s => (
                    <button key={s} onClick={() => setPrompt(s)}
                      className="text-xs px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-full transition-colors border border-rose-100">
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={enhance}
                disabled={!prompt.trim() || loading}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                {loading ? 'Adding feature...' : 'Add Feature'}
              </button>
            </>
          )}

          {status === 'success' && addedFeature && (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-1">Feature Added!</h3>
              <p className="text-gray-500 text-sm mb-1">
                <span className="font-semibold text-rose-500">{addedFeature.name}</span> has been added to your wedding planner.
              </p>
              <p className="text-xs text-gray-400 mb-6">{addedFeature.description}</p>
              <div className="flex gap-2">
                <button onClick={() => { setStatus('idle'); setPrompt(''); setAddedFeature(null); }}
                  className="flex-1 border border-gray-200 text-gray-600 hover:bg-gray-50 py-2.5 rounded-xl text-sm font-medium transition-colors">
                  Add Another
                </button>
                <button onClick={onClose}
                  className="flex-1 bg-rose-500 hover:bg-rose-600 text-white py-2.5 rounded-xl text-sm font-medium transition-colors">
                  View Feature
                </button>
              </div>
            </div>
          )}

          {status === 'exists' && (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-amber-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-1">Already Added</h3>
              <p className="text-gray-500 text-sm mb-6">This feature has already been added to your planner.</p>
              <button onClick={() => { setStatus('idle'); setPrompt(''); }}
                className="w-full bg-rose-500 hover:bg-rose-600 text-white py-2.5 rounded-xl text-sm font-medium transition-colors">
                Try a Different Feature
              </button>
            </div>
          )}

          {status === 'error' && (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-red-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-1">Something went wrong</h3>
              <p className="text-red-400 text-sm mb-6">{errorMsg}</p>
              <button onClick={() => setStatus('idle')}
                className="w-full bg-rose-500 hover:bg-rose-600 text-white py-2.5 rounded-xl text-sm font-medium transition-colors">
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
