import React, { useState } from 'react';
import { TrendingUp, Search, ExternalLink, Activity, Loader2, Lightbulb } from 'lucide-react';
import { researchViralTrends } from '../services/geminiService';
import { TrendResult } from '../types';

const TrendResearcher: React.FC = () => {
  const [niche, setNiche] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ trends: TrendResult[], analysis: string } | null>(null);

  const handleResearch = async () => {
    if (!niche) return;
    setIsLoading(true);
    try {
      const data = await researchViralTrends(niche);
      setResult(data);
    } catch (error) {
      console.error(error);
      alert('Research failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Viral Trend Researcher</h1>
        <p className="text-slate-400">Deep dive into a niche to find what's working right now using real-time Google data.</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Target Niche or Topic
        </label>
        <div className="flex gap-4">
          <input
            type="text"
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            placeholder="e.g., Minecraft Hardcore, Personal Finance, AI News..."
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            onKeyDown={(e) => e.key === 'Enter' && handleResearch()}
          />
          <button
            onClick={handleResearch}
            disabled={isLoading || !niche}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 px-6 rounded-xl transition-all disabled:opacity-50 flex items-center min-w-[140px] justify-center"
          >
             {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Search className="w-5 h-5 mr-2" />
                Research
              </>
            )}
          </button>
        </div>
      </div>

      {result && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* Analysis Card */}
          <div className="bg-slate-900/50 border border-emerald-900/30 rounded-2xl p-6">
            <div className="flex items-center text-emerald-400 mb-4">
              <Activity className="w-5 h-5 mr-2" />
              <h2 className="text-lg font-bold uppercase tracking-wider">Niche Analysis</h2>
            </div>
            <p className="text-slate-300 leading-relaxed">
              {result.analysis}
            </p>
          </div>

          {/* Viral Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {result.trends.map((trend, index) => (
              <div key={index} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col hover:border-slate-600 transition-colors">
                <div className="mb-4">
                    <span className="inline-block bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide mb-2">
                        Viral
                    </span>
                    <h3 className="text-lg font-bold text-white line-clamp-2 mb-1">{trend.title}</h3>
                    <div className="flex items-center text-slate-500 text-xs">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        {trend.views}
                    </div>
                </div>
                
                <div className="flex-1 bg-slate-950/50 rounded-xl p-4 border border-slate-800/50 mb-4">
                    <div className="flex items-start text-yellow-500 mb-2">
                        <Lightbulb className="w-4 h-4 mr-2 mt-0.5 shrink-0" />
                        <span className="text-xs font-bold uppercase">Why it works</span>
                    </div>
                    <p className="text-sm text-slate-400 leading-snug">
                        {trend.viralReason}
                    </p>
                </div>

                {trend.url && trend.url.startsWith('http') && (
                    <a 
                        href={trend.url} 
                        target="_blank" 
                        rel="noreferrer"
                        className="mt-auto flex items-center justify-center w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-sm font-medium transition-colors"
                    >
                        View Content <ExternalLink className="w-3 h-3 ml-2" />
                    </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TrendResearcher;