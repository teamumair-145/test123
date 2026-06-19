import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Wedding } from '../lib/types';

interface WeddingContextType {
  wedding: Wedding | null;
  loading: boolean;
  updateWedding: (data: Partial<Wedding>) => Promise<void>;
  refreshWedding: () => Promise<void>;
}

const WeddingContext = createContext<WeddingContextType | null>(null);

export function WeddingProvider({ children }: { children: React.ReactNode }) {
  const [wedding, setWedding] = useState<Wedding | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadWedding() {
    const { data } = await supabase.from('weddings').select('*').limit(1).maybeSingle();
    if (data) {
      setWedding(data);
    } else {
      const { data: created } = await supabase
        .from('weddings')
        .insert({ bride_name: '', groom_name: '', venue: '', total_budget: 0, notes: '' })
        .select()
        .single();
      if (created) setWedding(created);
    }
    setLoading(false);
  }

  useEffect(() => { loadWedding(); }, []);

  async function updateWedding(updates: Partial<Wedding>) {
    if (!wedding) return;
    const { data } = await supabase
      .from('weddings')
      .update(updates)
      .eq('id', wedding.id)
      .select()
      .single();
    if (data) setWedding(data);
  }

  return (
    <WeddingContext.Provider value={{ wedding, loading, updateWedding, refreshWedding: loadWedding }}>
      {children}
    </WeddingContext.Provider>
  );
}

export function useWedding() {
  const ctx = useContext(WeddingContext);
  if (!ctx) throw new Error('useWedding must be used inside WeddingProvider');
  return ctx;
}
