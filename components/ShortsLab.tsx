import React, { useState } from 'react';
import { Scissors, Zap, Copy, Loader2, Sparkles, Hash, Layers, MonitorPlay, Tag, Trophy } from 'lucide-react';
import { generateShortsLabData } from '../services/geminiService';
import { ShortsPackage } from '../types';

const ShortsLab: React.FC = () => {
  const [idea, setIdea] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ShortsPackage | null>(null);

  const handleGenerate = async () => {
    if (!idea.trim()) return;
    setIsLoading(true);
    try {
      const data = await generateShortsLabData(idea);
      setResult(data);
    } catch (error) {
      console.error(error);
      alert('Shorts Lab generation failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
            <Scissors className="w-8 h-8 mr-3 text-red-500" />
            Shorts Master Lab
          </h1>
          <p className="text-slate-400">Generate viral vertical titles with integrated #Shorts and localized tags.</p>
        </div>
      </div>

      <div className="max-w-4xl">
        <div className="glass-panel rounded-2xl p-6 border-red-500/20 bg-red-950/5">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center">
            <Zap className="w-5 h-5 mr-2 text-yellow-400" />
            Short Idea Input
          </h2>
          <div className="space-y-4">
            <textarea
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="What is your short about? (e.g., 'Showing my cool workspace setup')"
              className="w-full h-24 glass-input rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none text-sm"
            />
            <button
              onClick={handleGenerate}
              disabled={isLoading || !idea}
              className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-6 rounded-xl transition-all flex items-center justify-center shadow-lg group"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Sparkles className="w-5 h-5 mr-2 group-hover:animate-pulse" /> Optimize for Algorithm</>}
            </button>
          </div>
        </div>

        {result && (
          <div className="mt-8 space-y-8 animate-in slide-in-from-bottom-4">
            
            {/* Primary Section: Titles and local tags */}
            <div className="grid md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center px-1">
                        <Trophy className="w-4 h-4 mr-2 text-yellow-500" /> Viral Short Titles (Copy & Paste)
                    </h3>
                    {result.titleDividers.map((t, i) => (
                        <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col gap-3 group hover:border-red-500/50 transition-all">
                            <div className="flex justify-between items-center">
                                <span className="text-lg font-bold text-white">{t}</span>
                                <button onClick={() => copy(t)} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-all">
                                    <Copy className="w-4 h-4" />
                                </button>
                            </div>
                            {/* Tags specific to this title vibe */}
                            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/50">
                                {result.hashtags.slice(0, 3).map((tag, j) => (
                                    <span key={j} className="text-[10px] font-bold text-red-400/60 uppercase">{tag}</span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="space-y-6">
                    <div className="glass-panel rounded-xl p-5 border-emerald-500/20 bg-emerald-950/5">
                        <h3 className="text-xs font-black text-emerald-400 uppercase tracking-widest mb-4 flex items-center">
                            <Tag className="w-4 h-4 mr-2" /> 10x Viral Tags
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                            {result.suggestedTags.map((tag, i) => (
                                <button
                                    key={i}
                                    onClick={() => copy(tag)}
                                    className="text-[10px] bg-emerald-900/20 text-emerald-300 border border-emerald-800/50 px-2 py-1 rounded-md hover:bg-emerald-800/50 transition-all"
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                        <button 
                            onClick={() => copy(result.suggestedTags.join(', '))}
                            className="mt-4 w-full py-2 bg-emerald-900/20 border border-emerald-800/30 text-emerald-400 text-[9px] font-black uppercase tracking-widest rounded-lg hover:bg-emerald-800/40 transition-all"
                        >
                            Copy Tag Cloud
                        </button>
                    </div>

                    <div className="glass-panel rounded-xl p-5 border-blue-500/10">
                        <h3 className="text-xs font-black text-blue-400 uppercase tracking-widest mb-4 flex items-center">
                            <Layers className="w-4 h-4 mr-2" /> Vertical Tech Stack
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {result.techStack.map((tech, i) => (
                                <span key={i} className="text-[9px] bg-blue-900/20 text-blue-300 px-2 py-1 rounded border border-blue-800/50">
                                    {tech}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Strategy Section */}
            <div className="glass-panel rounded-2xl p-6 border-yellow-500/10">
                <h3 className="text-xs font-black text-yellow-500 uppercase tracking-widest mb-4 flex items-center">
                  <Zap className="w-4 h-4 mr-2" /> Retention Strategies (ECU)
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                    {result.retentionHooks.map((h, i) => (
                        <div key={i} className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 text-sm text-slate-400 flex items-start">
                             <span className="text-yellow-500 mr-3 mt-0.5 font-black text-xs">{i+1}</span>
                             {h}
                        </div>
                    ))}
                </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default ShortsLab;