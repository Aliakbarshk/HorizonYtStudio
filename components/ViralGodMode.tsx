import React, { useState } from 'react';
import { Sparkles, Zap, Flame, Target, MessageCircle, Copy, Loader2, MonitorPlay, Tag, Cpu, Activity, Lightbulb, UserCheck } from 'lucide-react';
import { generateGodModePackage } from '../services/geminiService';
import { GodModePackage } from '../types';

const ViralGodMode: React.FC = () => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GodModePackage | null>(null);

  const handleIgnite = async () => {
    if (!input.trim()) return;
    setIsLoading(true);
    try {
      const data = await generateGodModePackage(input);
      setResult(data);
    } catch (error) {
      console.error(error);
      alert('Virality Engine failed to ignite. Check your API key.');
    } finally {
      setIsLoading(false);
    }
  };

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="space-y-10 animate-in fade-in zoom-in-95 duration-700">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-black uppercase tracking-widest mb-2">
          <Flame className="w-3 h-3 mr-2 animate-pulse" /> Flagship Feature
        </div>
        <h1 className="text-5xl font-black text-white tracking-tighter sm:text-6xl">
          Viral <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-500 to-red-600">GOD-MODE</span>
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-lg">
          The ultimate 360° virality engine. One click to transform a simple idea into a high-engagement, viral masterpiece.
        </p>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="glass-panel rounded-3xl p-8 border-amber-500/30 shadow-2xl shadow-amber-900/10 relative overflow-hidden group">
          {/* Animated Background Decoration */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl group-hover:bg-amber-500/20 transition-all duration-1000"></div>
          
          <div className="relative z-10 space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-300 uppercase tracking-widest flex items-center">
                <Target className="w-4 h-4 mr-2 text-amber-500" /> Your Video Vision
              </label>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your video idea... (e.g., 'I spent 24 hours in a haunted shopping mall with a drone')"
                className="w-full h-32 glass-input rounded-2xl px-6 py-4 text-white placeholder-slate-600 focus:outline-none focus:ring-4 focus:ring-amber-500/20 resize-none text-xl leading-relaxed transition-all"
              />
            </div>
            
            <button
              onClick={handleIgnite}
              disabled={isLoading || !input}
              className="w-full h-20 bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 hover:from-amber-500 hover:to-red-500 text-white font-black text-2xl rounded-2xl transition-all shadow-xl shadow-orange-900/30 disabled:opacity-50 flex items-center justify-center group"
            >
              {isLoading ? (
                <div className="flex items-center space-x-3">
                  <Loader2 className="w-8 h-8 animate-spin" />
                  <span>SIMULATING VIRALITY...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-3 group-hover:scale-105 transition-transform">
                  <Zap className="w-8 h-8 fill-current" />
                  <span>IGNITE GOD-MODE</span>
                </div>
              )}
            </button>
          </div>
        </div>
      </div>

      {result && (
        <div className="grid lg:grid-cols-3 gap-8 pb-20">
          
          {/* Main Column: Strategy */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Elite Titles */}
            <div className="glass-panel rounded-3xl p-6 border-slate-700/50">
              <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-6 flex items-center">
                <MonitorPlay className="w-4 h-4 mr-2" /> Elite Viral Titles
              </h3>
              <div className="space-y-3">
                {result.titles.map((t, i) => (
                  <div key={i} className="group bg-slate-950/80 p-4 rounded-2xl flex justify-between items-center border border-slate-800/50 hover:border-amber-500/50 transition-all">
                    <span className="text-lg font-bold text-slate-200">{t}</span>
                    <button onClick={() => copy(t)} className="p-2 hover:bg-slate-800 rounded-xl transition-colors opacity-0 group-hover:opacity-100">
                      <Copy className="w-4 h-4 text-slate-500" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Retention Hook Script */}
            <div className="bg-gradient-to-br from-indigo-900/40 to-slate-900 border border-indigo-500/20 rounded-3xl p-8 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4">
                  <Activity className="w-12 h-12 text-indigo-500/20" />
               </div>
               <h3 className="text-sm font-black text-indigo-400 uppercase tracking-widest mb-4">First 10s: Retention Hook</h3>
               <div className="bg-black/40 p-6 rounded-2xl border border-white/5 font-mono text-indigo-100 leading-relaxed italic">
                 "{result.hookScript}"
               </div>
               <p className="mt-4 text-xs text-indigo-300/60 font-medium">Use fast cuts and on-screen text for these 10 seconds to maximize AVD.</p>
            </div>

            {/* Thumbnail Logic */}
            <div className="glass-panel rounded-3xl p-6 border-emerald-500/20">
              <h3 className="text-sm font-black text-emerald-400 uppercase tracking-widest mb-4 flex items-center">
                <Lightbulb className="w-4 h-4 mr-2" /> Perfect Thumbnail Prompt
              </h3>
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-slate-300 text-sm leading-relaxed">
                {result.thumbnailPrompt}
              </div>
            </div>

            {/* Engagement ECU */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="glass-panel rounded-3xl p-6 border-pink-500/20">
                 <h3 className="text-sm font-black text-pink-400 uppercase tracking-widest mb-4 flex items-center">
                  <UserCheck className="w-4 h-4 mr-2" /> ECU Tactics
                 </h3>
                 <ul className="space-y-3">
                    {result.ecuTactics.map((ecu, i) => (
                      <li key={i} className="text-sm text-slate-400 flex items-start">
                        <span className="text-pink-500 mr-2 mt-1">★</span> {ecu}
                      </li>
                    ))}
                 </ul>
              </div>
              <div className="glass-panel rounded-3xl p-6 border-blue-500/20">
                 <h3 className="text-sm font-black text-blue-400 uppercase tracking-widest mb-4 flex items-center">
                  <Cpu className="w-4 h-4 mr-2" /> Recommended Tech
                 </h3>
                 <div className="flex flex-wrap gap-2">
                    {result.techStack.map((tech, i) => (
                      <span key={i} className="text-[10px] bg-blue-900/20 text-blue-300 px-3 py-1.5 rounded-xl border border-blue-800/50 font-bold uppercase tracking-tighter">
                        {tech}
                      </span>
                    ))}
                 </div>
              </div>
            </div>
          </div>

          {/* Sidebar: Analytics & Triggers */}
          <div className="space-y-8">
            
            {/* Probability Score */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-4">
              <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Viral Probability</h3>
              <div className="relative inline-flex items-center justify-center">
                <svg className="w-40 h-40">
                  <circle className="text-slate-800" strokeWidth="12" stroke="currentColor" fill="transparent" r="70" cx="80" cy="80" />
                  <circle 
                    className="text-amber-500" 
                    strokeWidth="12" 
                    strokeDasharray={440}
                    strokeDashoffset={440 - (440 * result.viralProbability) / 100}
                    strokeLinecap="round" 
                    stroke="currentColor" 
                    fill="transparent" 
                    r="70" cx="80" cy="80" 
                  />
                </svg>
                <div className="absolute text-4xl font-black text-white">{result.viralProbability}%</div>
              </div>
              <p className="text-xs text-slate-500 italic">Simulated based on Current Algorithm Meta</p>
            </div>

            {/* Engagement Triggers */}
            <div className="glass-panel rounded-3xl p-6 border-amber-500/10 space-y-6">
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center">
                <MessageCircle className="w-4 h-4 mr-2" /> Viral Triggers
              </h3>
              
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Pin this comment</span>
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-sm text-amber-100 italic">
                  "{result.engagementTriggers.pinnedComment}"
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Community Poll</span>
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-sm text-slate-300">
                  "{result.engagementTriggers.communityPoll}"
                </div>
              </div>
            </div>

            {/* Master Tags */}
            <div className="glass-panel rounded-3xl p-6 border-slate-700/50">
               <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest flex items-center">
                    <Tag className="w-4 h-4 mr-2" /> Master Tags
                  </h3>
                  <button onClick={() => copy(result.advancedTags.join(', '))} className="text-[10px] font-bold text-amber-500 hover:text-amber-400">COPY ALL</button>
               </div>
               <div className="flex flex-wrap gap-2">
                  {result.advancedTags.map((tag, i) => (
                    <span key={i} className="text-[11px] bg-slate-900 text-slate-500 px-3 py-1 rounded-lg border border-slate-800">
                      {tag}
                    </span>
                  ))}
               </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default ViralGodMode;