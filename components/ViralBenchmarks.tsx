import React from 'react';
import { ExternalLink, TrendingUp, Info } from 'lucide-react';

interface Benchmark {
  title: string;
  views: string;
  hookUsed: string;
  url?: string;
}

interface ViralBenchmarksProps {
  benchmarks: Benchmark[];
}

const ViralBenchmarks: React.FC<ViralBenchmarksProps> = ({ benchmarks }) => {
  if (!benchmarks || benchmarks.length === 0) return null;

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-700">
      <div className="flex items-center space-x-2 text-slate-500 text-xs font-black uppercase tracking-widest px-1">
        <TrendingUp className="w-3 h-3 text-orange-500" />
        <span>Algorithm Benchmarks: Existing Viral Hits</span>
      </div>
      <div className="grid gap-3">
        {benchmarks.map((item, i) => (
          <div key={i} className="bg-slate-900/40 border border-slate-800 p-4 rounded-2xl group hover:border-orange-500/30 transition-all">
            <div className="flex justify-between items-start gap-3">
              <div className="flex-1">
                <h4 className="text-sm font-bold text-slate-200 mb-1 leading-tight group-hover:text-white transition-colors">
                  {item.title}
                </h4>
                <div className="flex items-center space-x-3 text-[10px]">
                  <span className="text-orange-400 font-black">{item.views} VIEWS</span>
                  <span className="text-slate-500 flex items-center">
                    <Info className="w-2.5 h-2.5 mr-1" />
                    Hook: {item.hookUsed}
                  </span>
                </div>
              </div>
              {item.url && (
                <a 
                  href={item.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-2 bg-slate-800 text-slate-400 rounded-lg hover:text-white hover:bg-orange-500/20 transition-all"
                >
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ViralBenchmarks;