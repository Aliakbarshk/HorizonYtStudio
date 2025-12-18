import React, { useState } from 'react';
import { Tag, Search, Copy, Loader2, Sparkles, Hash, Activity } from 'lucide-react';
import { generateAdvancedTags } from '../services/geminiService';

const TagLab: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setIsLoading(true);
    try {
      const tags = await generateAdvancedTags(topic);
      setResults(tags);
    } catch (error) {
      console.error(error);
      alert('Tag generation failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyAll = () => {
    navigator.clipboard.writeText(results.join(', '));
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
          <Tag className="w-8 h-8 mr-3 text-emerald-500" />
          Viral Tag Lab
        </h1>
        <p className="text-slate-400">Standalone engine to generate high-relevancy viral tags for your long-form or short-form videos.</p>
      </div>

      <div className="max-w-4xl">
        <div className="glass-panel rounded-2xl p-6 border-emerald-500/20">
          <div className="flex gap-2">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="What is your video about? (e.g., AI and Robotics news)"
              className="flex-1 glass-input rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
            />
            <button
              onClick={handleGenerate}
              disabled={isLoading || !topic}
              className="bg-emerald-600 hover:bg-emerald-500 p-4 rounded-xl transition-all shadow-lg shadow-emerald-900/20"
            >
              {isLoading ? <Loader2 className="w-6 h-6 animate-spin text-white" /> : <Sparkles className="w-6 h-6 text-white" />}
            </button>
          </div>
        </div>

        {results.length > 0 && (
          <div className="mt-8 glass-panel rounded-2xl p-8 border-slate-700/50 animate-in slide-in-from-bottom-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center">
                <Activity className="w-4 h-4 mr-2" /> Optimized Tag Cloud
              </h3>
              <button 
                onClick={copyAll}
                className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center px-4 py-2 bg-emerald-950/30 rounded-lg border border-emerald-800/30 transition-all"
              >
                <Copy className="w-3 h-3 mr-2" /> Copy All for Studio
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {results.map((tag, i) => (
                <button
                  key={i}
                  onClick={() => navigator.clipboard.writeText(tag)}
                  className="text-sm bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 px-4 py-2 rounded-xl border border-slate-800 transition-all flex items-center group"
                >
                  <Hash className="w-3 h-3 mr-1.5 opacity-30" />
                  {tag}
                  <Copy className="w-3 h-3 ml-2 opacity-0 group-hover:opacity-100 transition-all" />
                </button>
              ))}
            </div>
            
            <p className="mt-8 text-xs text-slate-600 italic text-center">
              Copy and paste these directly into the "Tags" section of your YouTube Studio upload page.
            </p>
          </div>
        )}

        {!results.length && !isLoading && (
          <div className="mt-20 text-center text-slate-700">
            <Tag className="w-16 h-16 mx-auto mb-4 opacity-10" />
            <p>Enter your topic above to see high-performing tags.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TagLab;
