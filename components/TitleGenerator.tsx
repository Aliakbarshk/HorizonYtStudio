import React, { useState } from 'react';
import { Sparkles, Copy, Loader2, Trophy } from 'lucide-react';
import { generateViralTitles, fetchViralBenchmarks } from '../services/geminiService';
import { saveToHistory } from '../services/storageService';
import { ViralTitleResult } from '../types';
import ViralBenchmarks from './ViralBenchmarks';

const TitleGenerator: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<ViralTitleResult[]>([]);
  const [benchmarks, setBenchmarks] = useState<any[]>([]);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setIsLoading(true);
    setResults([]);
    setBenchmarks([]);
    try {
      const [titles, benchmarkData] = await Promise.all([
        generateViralTitles(topic),
        fetchViralBenchmarks(topic)
      ]);
      setResults(titles);
      setBenchmarks(benchmarkData);
      saveToHistory('title', `Generated ${titles.length} titles for "${topic}"`, titles);
    } catch (error) {
      console.error(error);
      alert('Failed to generate titles. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Viral Title Generator</h1>
        <p className="text-slate-400">Transform your raw ideas into click-worthy titles optimized for the YouTube algorithm.</p>
      </div>

      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Your Video Idea or Working Title
        </label>
        <div className="flex gap-4 flex-col sm:flex-row">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., I built a house out of legos..."
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading || !topic}
            className="bg-purple-600 hover:bg-purple-500 text-white font-semibold py-3 px-6 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[140px]"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Generate
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
            {results.map((item, index) => (
            <div key={index} className="group bg-slate-900 border border-slate-800 hover:border-purple-500/50 rounded-xl p-5 transition-all hover:bg-slate-800/50">
                <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                    <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-purple-300 transition-colors">
                    {item.title}
                    </h3>
                    <p className="text-sm text-slate-400">{item.reasoning}</p>
                </div>
                <div className="flex flex-col items-end gap-3">
                    <div className="flex items-center bg-slate-950 rounded-lg px-3 py-1 border border-slate-800">
                        <Trophy className={`w-3 h-3 mr-2 ${item.score > 85 ? 'text-yellow-500' : 'text-slate-500'}`} />
                        <span className={`text-sm font-mono font-bold ${item.score > 85 ? 'text-green-400' : 'text-slate-300'}`}>
                            {item.score}
                        </span>
                    </div>
                    <button
                    onClick={() => navigator.clipboard.writeText(item.title)}
                    className="p-2 text-slate-500 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
                    title="Copy Title"
                    >
                    <Copy className="w-4 h-4" />
                    </button>
                </div>
                </div>
            </div>
            ))}
            {results.length === 0 && !isLoading && (
                <div className="text-center py-20 text-slate-500 bg-slate-900/20 rounded-2xl border border-dashed border-slate-800">
                    <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    <p>Enter an idea above to see magic happen.</p>
                </div>
            )}
        </div>
        
        <div className="lg:col-span-1">
            {benchmarks.length > 0 && <ViralBenchmarks benchmarks={benchmarks} />}
        </div>
      </div>
    </div>
  );
};

export default TitleGenerator;