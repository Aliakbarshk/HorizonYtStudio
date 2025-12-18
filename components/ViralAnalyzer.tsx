import React, { useState } from 'react';
import { Microscope, Loader2, Link as LinkIcon, Activity, CheckCircle, Tag, Users, Zap, Target, Layers, LayoutTemplate } from 'lucide-react';
import { analyzeViralVideo } from '../services/geminiService';
import { saveToHistory } from '../services/storageService';
import { AnalysisResult } from '../types';

const ViralAnalyzer: React.FC = () => {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleAnalyze = async () => {
    if (!url && !title) {
        alert("Please provide at least a URL or Title");
        return;
    }
    setIsLoading(true);
    try {
      const data = await analyzeViralVideo(url, title, description);
      setResult(data);
      saveToHistory('analysis', `Analyzed video "${title || url}" with score ${data.viralScore}`, data);
    } catch (error) {
      console.error(error);
      alert('Analysis failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Viral Video Analyzer</h1>
        <p className="text-slate-400">Deep-dive forensics into why a video goes viral. Reverse engineer success.</p>
      </div>

      <div className="grid xl:grid-cols-3 gap-8">
        {/* Input Section */}
        <div className="xl:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sticky top-6">
            <h3 className="text-white font-semibold mb-4 flex items-center">
                <Target className="w-5 h-5 mr-2 text-blue-500" />
                Video Details
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Video Link (Optional)
                </label>
                <div className="relative">
                    <LinkIcon className="absolute left-3 top-3.5 w-5 h-5 text-slate-500" />
                    <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://youtube.com/watch?v=..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Video Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Paste video title here..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Paste description..."
                  className="w-full h-32 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
                />
              </div>

              <button
                onClick={handleAnalyze}
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 px-6 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center shadow-lg shadow-blue-900/20"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Microscope className="w-5 h-5 mr-2" />
                    Deep Analyze
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="xl:col-span-2 space-y-6">
          {result ? (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-6">
              
              {/* Score & Main DNA */}
              <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 rounded-2xl p-6 flex flex-col justify-between">
                     <div className="flex justify-between items-start">
                        <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Viral Score</h3>
                        <Activity className={`w-6 h-6 ${result.viralScore > 80 ? 'text-green-500' : 'text-yellow-500'}`} />
                     </div>
                     <div className="mt-4">
                        <span className="text-5xl font-black text-white">{result.viralScore}</span>
                        <span className="text-slate-500 text-xl font-medium">/100</span>
                     </div>
                     <div className="mt-4 h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div 
                            className={`h-full rounded-full ${result.viralScore > 80 ? 'bg-green-500' : 'bg-yellow-500'}`} 
                            style={{width: `${result.viralScore}%`}} 
                        />
                     </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                     <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-4 flex items-center">
                        <Users className="w-4 h-4 mr-2" />
                        Audience Persona
                     </h3>
                     <p className="text-slate-300 text-sm leading-relaxed mb-4">
                        {result.audiencePersona}
                     </p>
                     <div className="flex flex-wrap gap-2">
                        {result.emotionalTriggers.map((trig, i) => (
                             <span key={i} className="flex items-center text-xs bg-purple-900/30 text-purple-300 px-3 py-1 rounded-full border border-purple-800/50">
                                <Zap className="w-3 h-3 mr-1" /> {trig}
                             </span>
                        ))}
                     </div>
                  </div>
              </div>

              {/* Comprehensive Breakdown */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                 <div className="mb-6">
                     <h3 className="text-white font-bold text-lg mb-2">Forensic Breakdown</h3>
                     <p className="text-slate-400 text-sm">{result.explanation}</p>
                 </div>
                 
                 <div className="grid md:grid-cols-2 gap-8">
                     <div>
                        <h4 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-3 flex items-center">
                            <CheckCircle className="w-4 h-4 mr-2" /> Psychological Hooks
                        </h4>
                        <ul className="space-y-2">
                            {result.hooks.map((hook, i) => (
                                <li key={i} className="text-slate-300 text-sm flex items-start">
                                    <span className="mr-2 text-green-500">•</span> {hook}
                                </li>
                            ))}
                        </ul>
                     </div>
                     <div>
                        <h4 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-3 flex items-center">
                            <Tag className="w-4 h-4 mr-2" /> Keywords
                        </h4>
                        <div className="flex flex-wrap gap-2">
                            {result.keywords.map((kw, i) => (
                                <span key={i} className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded border border-slate-700">
                                    #{kw}
                                </span>
                            ))}
                        </div>
                     </div>
                 </div>
              </div>

              {/* Strategy & Improvement */}
              <div className="grid md:grid-cols-2 gap-6">
                 <div className="bg-slate-900 border border-red-900/20 rounded-2xl p-6">
                    <h3 className="text-red-400 text-xs font-bold uppercase tracking-wider mb-4 flex items-center">
                        <Layers className="w-4 h-4 mr-2" /> Content Gap
                    </h3>
                    <p className="text-slate-300 text-sm leading-relaxed">
                        {result.contentGap}
                    </p>
                 </div>
                 
                 <div className="bg-slate-900 border border-blue-900/20 rounded-2xl p-6">
                    <h3 className="text-blue-400 text-xs font-bold uppercase tracking-wider mb-4 flex items-center">
                        <LayoutTemplate className="w-4 h-4 mr-2" /> Thumbnail Strategy
                    </h3>
                    <p className="text-slate-300 text-sm leading-relaxed">
                        {result.thumbnailStrategy}
                    </p>
                 </div>
              </div>

              {/* Better Titles */}
              <div className="bg-gradient-to-r from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-6">
                 <h3 className="text-white text-sm font-bold mb-4">Proposed Viral Alternatives</h3>
                 <div className="space-y-3">
                    {result.titleAlternatives.map((alt, i) => (
                        <div key={i} className="bg-slate-800/50 p-3 rounded-lg text-slate-200 text-sm border border-slate-700/50 flex items-center">
                            <span className="text-slate-500 mr-3 font-mono">0{i+1}</span>
                            {alt}
                        </div>
                    ))}
                 </div>
              </div>

            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-slate-900/30 border border-slate-800 border-dashed rounded-2xl text-slate-500 p-8">
                <Microscope className="w-16 h-16 mb-4 opacity-20" />
                <p>Enter details to start the analysis</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViralAnalyzer;