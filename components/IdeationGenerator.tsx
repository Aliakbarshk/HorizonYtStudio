import React, { useState } from 'react';
import { Lightbulb, Sparkles, Loader2, Copy, FileText, ArrowRight } from 'lucide-react';
import { generateViralPackage } from '../services/geminiService';
import { saveToHistory } from '../services/storageService';
import { IdeationResult } from '../types';

const IdeationGenerator: React.FC = () => {
  const [idea, setIdea] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<IdeationResult | null>(null);

  const handleGenerate = async () => {
    if (!idea.trim()) return;
    setIsLoading(true);
    try {
      const data = await generateViralPackage(idea);
      setResult(data);
      saveToHistory('ideation', `Created viral package for idea "${idea}"`, data);
    } catch (error) {
      console.error(error);
      alert('Generation failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Idea to Video</h1>
        <p className="text-slate-400">Enter a simple concept, get a complete viral package: Best Title + Optimized Description.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        
        {/* Input Side */}
        <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <label className="block text-sm font-medium text-slate-300 mb-3">
                    What's your video idea?
                </label>
                <textarea
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    placeholder="e.g. I want to make a video about cooking stake in a dishwasher..."
                    className="w-full h-40 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none mb-4 text-lg"
                />
                <button
                    onClick={handleGenerate}
                    disabled={isLoading || !idea}
                    className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-4 px-6 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center text-lg shadow-lg shadow-amber-900/20"
                >
                    {isLoading ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                    <>
                        <Sparkles className="w-5 h-5 mr-2" />
                        Create Viral Package
                    </>
                    )}
                </button>
            </div>
        </div>

        {/* Output Side */}
        <div className="space-y-6">
            {result ? (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {/* Title Card */}
                    <div className="bg-slate-900 border border-amber-900/30 rounded-2xl p-6 relative group">
                         <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                                onClick={() => navigator.clipboard.writeText(result.title)}
                                className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white"
                            >
                                <Copy className="w-4 h-4" />
                            </button>
                        </div>
                        <h3 className="text-amber-500 text-xs font-bold uppercase tracking-wider mb-2">Selected Viral Title</h3>
                        <p className="text-2xl font-bold text-white leading-tight">{result.title}</p>
                    </div>

                    {/* Description Card */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative group">
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                                onClick={() => navigator.clipboard.writeText(result.description)}
                                className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white"
                            >
                                <Copy className="w-4 h-4" />
                            </button>
                        </div>
                        <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">Optimized Description</h3>
                        <div className="bg-slate-950 rounded-xl p-4 border border-slate-800">
                            <p className="text-slate-300 text-sm whitespace-pre-wrap font-mono">{result.description}</p>
                        </div>
                    </div>

                    {/* Strategy Note */}
                    <div className="bg-amber-900/10 border border-amber-900/30 rounded-2xl p-6">
                        <div className="flex items-start text-amber-500 mb-2">
                             <Lightbulb className="w-5 h-5 mr-2 mt-0.5" />
                             <span className="font-bold">Strategy Note</span>
                        </div>
                        <p className="text-slate-400 text-sm">{result.strategy}</p>
                    </div>

                </div>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 p-8 border border-slate-800 border-dashed rounded-2xl bg-slate-900/30">
                    <ArrowRight className="w-12 h-12 mb-4 opacity-20" />
                    <p>Enter an idea to generate your package</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default IdeationGenerator;