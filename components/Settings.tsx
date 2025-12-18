import React, { useState, useEffect } from 'react';
import { Palette, Monitor, Zap, Flame, Key, ShieldCheck, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Theme } from '../types';

interface SettingsProps {
  currentTheme: Theme;
  setTheme: (theme: Theme) => void;
}

const Settings: React.FC<SettingsProps> = ({ currentTheme, setTheme }) => {
  const [apiKey, setApiKey] = useState('');
  const [showPowerOverlay, setShowPowerOverlay] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  useEffect(() => {
    const savedKey = localStorage.getItem('horizon_user_api_key');
    if (savedKey) setApiKey(savedKey);
  }, []);

  const handleSaveKey = () => {
    if (!apiKey.trim()) {
      setSaveStatus('error');
      return;
    }
    
    try {
      localStorage.setItem('horizon_user_api_key', apiKey.trim());
      setSaveStatus('success');
      setShowPowerOverlay(true);
      // Fulfilling request for "Power Activated" animation
      setTimeout(() => setShowPowerOverlay(false), 2800);
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (e) {
      setSaveStatus('error');
    }
  };

  const handleClearKey = () => {
    localStorage.removeItem('horizon_user_api_key');
    setApiKey('');
    setSaveStatus('idle');
  };

  const themes: { id: Theme; name: string; description: string; colors: string }[] = [
    { id: 'default', name: 'Cosmic Violet', description: 'Classic Horizon experience.', colors: 'from-purple-900 to-slate-900' },
    { id: 'neon', name: 'Cyber Neon', description: 'Hacker vibes.', colors: 'from-emerald-900 to-black' },
    { id: 'midnight', name: 'Midnight Blue', description: 'Focused productivity.', colors: 'from-blue-900 to-slate-950' },
    { id: 'ocean', name: 'Oceanic', description: 'Calming teal gradients.', colors: 'from-cyan-900 to-slate-900' }
  ];

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-20 relative">
      
      {/* Power Activation Overlay (User Requested Animation) */}
      {showPowerOverlay && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
          <div className="absolute inset-0 bg-orange-600/30 backdrop-blur-xl animate-in fade-in duration-500"></div>
          <div className="relative flex flex-col items-center animate-in zoom-in slide-in-from-bottom-12 duration-700">
             <div className="p-14 bg-gradient-to-br from-orange-500 to-red-600 rounded-full shadow-[0_0_120px_rgba(249,115,22,0.9)] mb-8 ring-4 ring-white/20">
                <Flame className="w-36 h-36 text-white animate-pulse" />
             </div>
             <h2 className="text-8xl font-black text-white tracking-tighter drop-shadow-[0_15px_15px_rgba(0,0,0,0.6)]">POWER ACTIVATED</h2>
             <p className="text-orange-50 text-3xl font-black uppercase mt-6 tracking-[0.6em] text-center drop-shadow-lg">
                Engine Unleashed
             </p>
          </div>
        </div>
      )}

      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
        <p className="text-slate-400">Manage your workspace configuration and master access key.</p>
      </div>

      <div className="space-y-8">
        
        {/* API Key Section */}
        <section className="bg-slate-900/50 border border-slate-800 rounded-[2rem] p-8">
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-xl font-bold text-white flex items-center">
              <Key className="w-5 h-5 mr-3 text-orange-500" />
              Engine Key Configuration
            </h2>
            {localStorage.getItem('horizon_user_api_key') && (
              <div className="flex items-center text-green-400 text-[10px] font-black uppercase tracking-widest bg-green-400/10 px-3 py-1 rounded-full border border-green-400/20">
                <ShieldCheck className="w-3 h-3 mr-2" /> Custom Key Active
              </div>
            )}
          </div>
          
          <p className="text-sm text-slate-400 mb-8 leading-relaxed">
            Input your personal API key to unlock Maximum Power Mode. If no key is provided, the system defaults to the pre-configured environment key.
          </p>

          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-inner">
            <div className="flex flex-col gap-4">
               <div className="relative">
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Paste your API access key here..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-6 py-4 text-white placeholder-slate-600 focus:outline-none focus:ring-4 focus:ring-orange-500/20 transition-all font-mono"
                  />
               </div>
               
               <div className="flex items-center gap-4">
                  <button
                    onClick={handleSaveKey}
                    className="flex-1 py-4 bg-orange-600 hover:bg-orange-500 text-white font-black rounded-xl transition-all shadow-xl shadow-orange-900/20 flex items-center justify-center active:scale-95 text-lg uppercase tracking-widest"
                  >
                    {saveStatus === 'success' ? <CheckCircle2 className="w-6 h-6 mr-2" /> : "Save & Activate Key"}
                  </button>
                  
                  {apiKey && (
                    <button 
                      onClick={handleClearKey}
                      className="p-4 bg-slate-800 hover:bg-red-600/20 text-slate-500 hover:text-red-400 rounded-xl transition-all border border-slate-700"
                      title="Clear Key"
                    >
                      <Trash2 className="w-6 h-6" />
                    </button>
                  )}
               </div>

               {saveStatus === 'error' && (
                  <p className="text-red-400 text-xs font-bold flex items-center mt-2">
                    <AlertCircle className="w-3 h-3 mr-2" /> Key failed to activate. Please verify the input.
                  </p>
               )}
            </div>
          </div>
        </section>

        {/* Theme Section */}
        <section className="bg-slate-900/50 border border-slate-800 rounded-[2rem] p-8">
          <h2 className="text-xl font-bold text-white mb-8 flex items-center">
            <Palette className="w-5 h-5 mr-3 text-purple-500" />
            Studio Appearance
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {themes.map((theme) => (
              <button
                key={theme.id}
                onClick={() => setTheme(theme.id)}
                className={`relative p-6 rounded-2xl border text-left transition-all group ${currentTheme === theme.id ? 'border-purple-500 bg-slate-800 shadow-lg shadow-purple-900/10' : 'border-slate-800 bg-slate-950/50 hover:border-slate-600'}`}
              >
                <div className={`absolute top-6 right-6 w-5 h-5 rounded-full bg-gradient-to-br ${theme.colors} border border-white/20 shadow-inner`} />
                <h3 className={`font-black mb-1 ${currentTheme === theme.id ? 'text-purple-400' : 'text-slate-200'}`}>{theme.name}</h3>
                <p className="text-xs text-slate-500">{theme.description}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Info Section */}
        <section className="bg-slate-900/50 border border-slate-800 rounded-[2rem] p-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center">
            <Monitor className="w-5 h-5 mr-3 text-blue-500" />
            Engine Status
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Horizon YT Studio operates using high-performance Content Intelligence. Your environment is optimized for algorithmic dominance.
          </p>
          <div className="mt-6 flex items-center text-[10px] font-black text-slate-600 uppercase tracking-widest">
            <Zap className="w-3 h-3 mr-2 text-orange-500" />
            System Version: 1.2.5 PRO
          </div>
        </section>
      </div>
    </div>
  );
};

export default Settings;