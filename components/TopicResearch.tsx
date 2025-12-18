import React, { useState } from 'react';
import { Search, Loader2, Globe, Newspaper, Info, TrendingUp, Sparkles, Copy, Layout } from 'lucide-react';
import { fetchTopicResearch } from '../services/geminiService';

const TopicResearch: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleResearch = async () => {
    if (!topic.trim()) return;
    setIsLoading(true);
    try {
      const data = await fetchTopicResearch(topic);
      setResult(data);
    } catch (e) {
      alert("Research failed. Check your API configuration.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-10 pb-20 animate-in fade-in zoom-in-95 duration-700">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-500 text-xs font-black uppercase tracking-widest mb-2">
          <Globe className="w-3 h-3 mr-2" /> LIVE WEB INTELLIGENCE
        </div>
        <h1 className="text-5xl font-black text-white tracking-tighter sm:text-6xl uppercase">
          TOPIC <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-600">RESEARCH</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
          Fetch the latest information, news, and facts directly from the web to power your content.
        </p>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="glass-panel rounded-3xl p-8 border-blue-500/30">
          <div className="flex gap-4">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter video topic... (e.g. 'Latest developments in Quantum Computing')"
              className="flex-1 glass-input rounded-2xl px-6 py-4 text-white placeholder-slate-600 focus:outline-none focus:ring-4 focus:ring-blue-500/20 text-xl font-bold transition-all"
              onKeyDown={(e) => e.key === 'Enter' && handleResearch()}
            />
            <button
              onClick={handleResearch}
              disabled={isLoading || !topic}
              className="px-8 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl shadow-xl transition-all flex items-center"
            >
              {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Search className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {result && (
        <div className="grid lg:grid-cols-12 gap-10 animate-in slide-in-from-bottom-8 duration-1000">
          <div className="lg:col-span-8 space-y-10">
            {/* Main Info */}
            <div className="glass-panel rounded-3xl p-8 border-slate-700/50">
              <h3 className="text-sm font-black text-blue-400 uppercase tracking-widest mb-6 flex items-center">
                <Info className="w-5 h-5 mr-3" /> Topic Intelligence
              </h3>
              <div className="text-slate-200 leading-relaxed text-lg bg-slate-950 p-6 rounded-2xl border border-white/5 whitespace-pre-wrap">
                {result.mainInformation}
              </div>
            </div>

            {/* Facts */}
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="glass-panel rounded-3xl p-8 border-emerald-500/20 bg-emerald-950/5">
                <h3 className="text-sm font-black text-emerald-400 uppercase tracking-widest mb-6 flex items-center">
                  <Sparkles className="w-5 h-5 mr-3" /> Key Facts
                </h3>
                <ul className="space-y-4">
                  {result.keyFacts.map((fact: string, i: number) => (
                    <li key={i} className="text-slate-300 text-sm flex items-start">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 mr-3 shrink-0" />
                      {fact}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="glass-panel rounded-3xl p-8 border-orange-500/20 bg-orange-950/5">
                <h3 className="text-sm font-black text-orange-400 uppercase tracking-widest mb-6 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-3" /> Trending Subs
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.relatedTrendingTopics.map((sub: string, i: number) => (
                    <span key={i} className="px-3 py-1.5 bg-orange-900/20 text-orange-300 rounded-lg border border-orange-800/30 text-xs font-bold">
                      {sub}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-10">
            {/* News Feed */}
            <div className="glass-panel rounded-3xl p-8 border-slate-800">
              <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-6 flex items-center">
                <Newspaper className="w-5 h-5 mr-3" /> Latest Reports
              </h3>
              <div className="space-y-4">
                {result.latestNews.map((news: string, i: number) => (
                  <div key={i} className="p-4 bg-slate-950 rounded-2xl border border-white/5 text-sm text-slate-400 leading-relaxed">
                    {news}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-900/20 to-indigo-900/20 border border-blue-500/20 rounded-3xl p-8">
              <h3 className="text-xs font-black text-blue-400 uppercase tracking-widest mb-4">Content Strategy</h3>
              <p className="text-slate-400 text-sm leading-relaxed italic">
                Use the facts on the left to build authority. The "Latest Reports" can serve as your video's "Why Now" hook to trigger immediate relevance.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TopicResearch;