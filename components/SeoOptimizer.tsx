import React, { useState } from 'react';
import { Search, RefreshCw, Wand2, Copy, Hash, Loader2 } from 'lucide-react';
import { optimizeSeoAndDescription } from '../services/geminiService';
import { SeoResult } from '../types';

const SeoOptimizer: React.FC = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mode, setMode] = useState<'remix' | 'fresh'>('fresh');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SeoResult | null>(null);

  const handleOptimize = async () => {
    if (!title) return;
    setIsLoading(true);
    try {
      const data = await optimizeSeoAndDescription(title, description, mode);
      setResult(data);
    } catch (error) {
      console.error(error);
      alert('Failed to optimize description.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8 h-full">
      {/* Input Column */}
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">SEO & Description</h1>
          <p className="text-slate-400">Modify existing descriptions or generate fresh ones with embedded viral keywords.</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex gap-2 mb-6 bg-slate-950 p-1 rounded-lg border border-slate-800 w-fit">
            <button
              onClick={() => setMode('fresh')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                mode === 'fresh' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Fresh Create
            </button>
            <button
              onClick={() => setMode('remix')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                mode === 'remix' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Copy & Remix
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Video Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter your target video title"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {mode === 'remix' && (
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Existing Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Paste the description you want to remix..."
                  className="w-full h-32 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
            )}

            <button
              onClick={handleOptimize}
              disabled={isLoading || !title}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 px-6 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Wand2 className="w-5 h-5 mr-2" />
                  {mode === 'remix' ? 'Remix Description' : 'Generate Optimized Description'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Output Column */}
      <div className="space-y-6">
         <div className="h-full flex flex-col">
            <h2 className="text-xl font-semibold text-white mb-4">Optimization Results</h2>
            
            {result ? (
                <div className="flex-1 space-y-4">
                    {/* Keywords Found */}
                    <div className="bg-slate-900/50 border border-green-900/30 rounded-xl p-4">
                        <div className="flex items-center text-green-400 mb-2">
                            <Search className="w-4 h-4 mr-2" />
                            <span className="text-sm font-bold">VIRAL TOPICS FOUND</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {result.keywords.map((kw, i) => (
                                <span key={i} className="text-xs bg-green-900/20 text-green-300 px-2 py-1 rounded-full border border-green-900/50">
                                    {kw}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Description Output */}
                    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
                        <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex justify-between items-center">
                            <span className="text-sm font-medium text-slate-300">Description</span>
                            <button 
                                onClick={() => navigator.clipboard.writeText(result.optimizedDescription)}
                                className="text-slate-400 hover:text-white"
                            >
                                <Copy className="w-4 h-4" />
                            </button>
                        </div>
                        <textarea
                            readOnly
                            value={result.optimizedDescription}
                            className="w-full h-48 bg-slate-900 p-4 text-slate-300 text-sm focus:outline-none resize-none"
                        />
                    </div>

                    {/* Tags Output */}
                    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
                         <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex justify-between items-center">
                            <div className="flex items-center text-slate-300">
                                <Hash className="w-4 h-4 mr-2" />
                                <span className="text-sm font-medium">Generated Tags</span>
                            </div>
                            <button 
                                onClick={() => navigator.clipboard.writeText(result.tags.join(','))}
                                className="text-slate-400 hover:text-white"
                            >
                                <Copy className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="p-4 flex flex-wrap gap-2">
                            {result.tags.map((tag, i) => (
                                <span key={i} className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded border border-slate-700">
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex-1 bg-slate-900/30 border border-slate-800 border-dashed rounded-2xl flex flex-col items-center justify-center text-slate-500">
                    <RefreshCw className="w-12 h-12 mb-4 opacity-20" />
                    <p>Results will appear here</p>
                </div>
            )}
         </div>
      </div>
    </div>
  );
};

export default SeoOptimizer;