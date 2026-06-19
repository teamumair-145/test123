import { useState, useEffect } from 'react';
import { Heart, Users, CheckSquare, IndianRupee, Briefcase, Sparkles, ChevronRight, Trash2, Menu, X } from 'lucide-react';
import { WeddingProvider, useWedding } from './context/WeddingContext';
import { supabase } from './lib/supabase';
import Overview from './components/Overview';
import GuestList from './components/GuestList';
import Checklist from './components/Checklist';
import Budget from './components/Budget';
import Vendors from './components/Vendors';
import EnhanceApp from './components/EnhanceApp';
import DynamicFeatureView from './components/DynamicFeatureView';
import type { DynamicFeature } from './lib/types';
import * as LucideIcons from 'lucide-react';

type CoreTab = 'overview' | 'guests' | 'checklist' | 'budget' | 'vendors';

const CORE_TABS = [
  { id: 'overview' as CoreTab, label: 'Overview', icon: Heart },
  { id: 'guests' as CoreTab, label: 'Guests', icon: Users },
  { id: 'checklist' as CoreTab, label: 'Checklist', icon: CheckSquare },
  { id: 'budget' as CoreTab, label: 'Budget', icon: IndianRupee },
  { id: 'vendors' as CoreTab, label: 'Vendors', icon: Briefcase },
];

function getIcon(name: string) {
  const icons = LucideIcons as Record<string, React.ComponentType<{ className?: string }>>;
  return icons[name] || icons['Star'];
}

function AppContent() {
  const { wedding } = useWedding();
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [dynamicFeatures, setDynamicFeatures] = useState<DynamicFeature[]>([]);
  const [showEnhance, setShowEnhance] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => { if (wedding) loadFeatures(); }, [wedding]);

  async function loadFeatures() {
    const { data } = await supabase
      .from('dynamic_features')
      .select('*')
      .eq('wedding_id', wedding!.id)
      .eq('enabled', true)
      .order('created_at', { ascending: true });
    if (data) setDynamicFeatures(data);
  }

  async function removeFeature(id: string, key: string) {
    await supabase.from('dynamic_features').delete().eq('id', id);
    await supabase.from('dynamic_feature_data').delete().eq('wedding_id', wedding!.id).eq('feature_key', key);
    if (activeTab === key) setActiveTab('overview');
    loadFeatures();
  }

  const activeFeature = dynamicFeatures.find(f => f.feature_key === activeTab);
  const isCoreTab = CORE_TABS.some(t => t.id === activeTab);

  function NavItems({ mobile = false }: { mobile?: boolean }) {
    return (
      <>
        {CORE_TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setActiveTab(id); if (mobile) setMobileMenuOpen(false); }}
            className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === id ? 'bg-rose-50 text-rose-600' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'}`}
          >
            <Icon className={`w-4 h-4 flex-shrink-0 ${activeTab === id ? 'text-rose-500' : 'text-gray-400'}`} />
            {label}
          </button>
        ))}

        {dynamicFeatures.length > 0 && (
          <div className="pt-3 mt-2 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">Added Features</p>
            {dynamicFeatures.map(feature => {
              const Icon = getIcon(feature.config.icon);
              return (
                <div key={feature.id} className={`group flex items-center gap-2 w-full px-3 py-2.5 rounded-xl transition-all ${activeTab === feature.feature_key ? 'bg-rose-50' : 'hover:bg-gray-50'}`}>
                  <button
                    onClick={() => { setActiveTab(feature.feature_key); if (mobile) setMobileMenuOpen(false); }}
                    className="flex items-center gap-3 flex-1 text-left"
                  >
                    <div className="w-4 h-4 flex-shrink-0 flex items-center justify-center">
                      <Icon className="w-4 h-4" style={{ color: feature.config.color || '#e11d48' }} />
                    </div>
                    <span className={`text-sm font-medium truncate ${activeTab === feature.feature_key ? 'text-rose-600' : 'text-gray-600'}`}>
                      {feature.feature_name}
                    </span>
                  </button>
                  <button
                    onClick={() => removeFeature(feature.id, feature.feature_key)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-400 rounded transition-all"
                    title="Remove feature"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div className="pt-3 mt-2 border-t border-gray-100">
          <button
            onClick={() => { setShowEnhance(true); if (mobile) setMobileMenuOpen(false); }}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-rose-50 to-pink-50 hover:from-rose-100 hover:to-pink-100 text-rose-600 transition-all border border-rose-100"
          >
            <Sparkles className="w-4 h-4 text-rose-500" />
            Enhance App
            <ChevronRight className="w-3.5 h-3.5 ml-auto text-rose-400" />
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-60 bg-white border-r border-gray-100 shadow-sm fixed top-0 left-0 h-screen z-40">
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center">
              <Heart className="w-4 h-4 text-white fill-white" />
            </div>
            <div>
              <div className="text-sm font-bold text-gray-800">Shadi Planner</div>
              <div className="text-xs text-gray-400">Wedding Manager</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <NavItems />
        </nav>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center">
              <Heart className="w-3.5 h-3.5 text-white fill-white" />
            </div>
            <span className="text-sm font-bold text-gray-800">Shadi Planner</span>
          </div>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 rounded-lg hover:bg-gray-100">
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
        {mobileMenuOpen && (
          <div className="px-3 pb-3 space-y-0.5 border-t border-gray-100 bg-white max-h-[80vh] overflow-y-auto">
            <NavItems mobile />
          </div>
        )}
      </div>

      {/* Main Content */}
      <main className="flex-1 lg:ml-60 pt-16 lg:pt-0">
        <div className="max-w-4xl mx-auto px-4 py-6 lg:px-8 lg:py-8">
          {isCoreTab && (
            <>
              {activeTab === 'overview' && <Overview />}
              {activeTab === 'guests' && <GuestList />}
              {activeTab === 'checklist' && <Checklist />}
              {activeTab === 'budget' && <Budget />}
              {activeTab === 'vendors' && <Vendors />}
            </>
          )}
          {!isCoreTab && activeFeature && (
            <DynamicFeatureView feature={activeFeature} />
          )}
        </div>
      </main>

      {showEnhance && (
        <EnhanceApp
          onFeatureAdded={() => { loadFeatures(); setShowEnhance(false); }}
          onClose={() => setShowEnhance(false)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <WeddingProvider>
      <AppContent />
    </WeddingProvider>
  );
}
