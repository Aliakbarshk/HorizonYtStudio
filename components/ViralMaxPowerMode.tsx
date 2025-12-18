import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Zap, Flame, Target, MessageCircle, Copy, Loader2, FileText, Volume2, Play, Pause, Wand2, ChevronDown, Download, Image as ImageIcon, BarChart, Info, Trophy, CheckCircle2, AlertTriangle, FileAudio } from 'lucide-react';
import { generateMaxPowerPackage, generateThumbnailFromPrompt, generateScriptFromTitle, textToSpeech, audioBufferToWav } from '../services/geminiService';

const ViralMaxPowerMode: React.FC = () => {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [isThumbGenerating, setIsThumbGenerating] = useState(false);
  const [isScriptLoading, setIsScriptLoading] = useState(false);
  const [isTtsLoading, setIsTtsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [script, setScript] = useState<string | null>(null);
  const [generatedThumbnail, setGeneratedThumbnail] = useState<string | null>(null);
  const [selectedVoice, setSelectedVoice] = useState('Kore');
  const [showVoiceMenu, setShowVoiceMenu] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const audioBufferRef = useRef<AudioBuffer | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const voices = [
    { name: 'John', id: 'Fenrir', desc: 'Deep & Authoritative' },
    { name: 'Alex', id: 'Zephyr', desc: 'Energetic & Youthful' },
    { name: 'Steve', id: 'Puck', desc: 'Casual & Friendly' },
    { name: 'Rosa', id: 'Kore', desc: 'Clear & Professional' },
  ];

  const handleIgnite = async () => {
    if (!input.trim()) return;
    setStatus('loading');
    setResult(null);
    setGeneratedThumbnail(null);
    setScript(null);
    try {
      const data = await generateMaxPowerPackage(input);
      if (!data || Object.keys(data).length === 0) throw new Error("Empty data");
      setResult(data);
      setStatus('success');
    } catch (e) {
      setStatus('error');
    }
  };

  const handleGenerateScript = async () => {
    if (!result?.titles?.[0]?.text) return;
    setIsScriptLoading(true);
    try {
      const s = await generateScriptFromTitle(result.titles[0].text, true);
      setScript(s);
    } catch (e) {
      alert("Script generation failed.");
    } finally {
      setIsScriptLoading(false);
    }
  };

  const handleGenerateSpeech = async () => {
    if (!script) return;
    setIsTtsLoading(true);
    if (sourceNodeRef.current) sourceNodeRef.current.stop();
    try {
      const buffer = await textToSpeech(script, selectedVoice);
      audioBufferRef.current = buffer;
      playAudio();
    } catch (e) {
      alert("Speech synthesis failed.");
    } finally {
      setIsTtsLoading(false);
    }
  };

  const playAudio = () => {
    if (!audioBufferRef.current) return;
    if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    const source = ctx.createBufferSource();
    source.buffer = audioBufferRef.current;
    source.connect(ctx.destination);
    source.onended = () => setIsPlaying(false);
    sourceNodeRef.current = source;
    source.start(0);
    setIsPlaying(true);
  };

  const stopAudio = () => {
    if (sourceNodeRef.current) sourceNodeRef.current.stop();
    setIsPlaying(false);
  };

  const handleDownloadAudio = () => {
    if (!audioBufferRef.current) return;
    const blob = audioBufferToWav(audioBufferRef.current);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `voiceover_${selectedVoice}.wav`; a.click();
  };

  const handleGenerateThumbnail = async () => {
    if (!result?.thumbnailPrompt) return;
    setIsThumbGenerating(true);
    try {
      const img = await generateThumbnailFromPrompt(result.thumbnailPrompt);
      setGeneratedThumbnail(img);
    } catch (e) {
      alert('Visual synthesis failed.');
    } finally {
      setIsThumbGenerating(false);
    }
  };

  const copy = (text: string) => navigator.clipboard.writeText(text);

  return (
    <div className="space-y-12 pb-24 animate-in fade-in zoom-in-95 duration-700">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-500 text-xs font-black uppercase tracking-widest mb-2">
          <Zap className="w-3 h-3 mr-2 animate-pulse" /> ENGINE MAX POWER
        </div>
        <h1 className="text-5xl font-black text-white tracking-tighter sm:text-7xl uppercase">
          VIRAL <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-red-500 to-red-700">COMMAND</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
          The ultimate master tool for guaranteed content dominance. Re-optimized for extreme speed.
        </p>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="glass-panel rounded-[2.5rem] p-10 border-orange-500/30 relative overflow-hidden group shadow-2xl shadow-orange-950/20">
          <div className="relative z-10 space-y-8">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={status === 'loading'}
              placeholder="Enter your video idea or topic... (e.g. 'How I survived 48 hours in a luxury vault')"
              className="w-full h-44 glass-input rounded-3xl px-8 py-6 text-white placeholder-slate-600 focus:outline-none focus:ring-4 focus:ring-orange-500/20 resize-none text-2xl font-bold transition-all leading-relaxed"
            />
            {status === 'error' && (
                <div className="flex items-center text-red-400 text-sm font-bold bg-red-950/20 p-4 rounded-xl border border-red-900/30">
                    <AlertTriangle className="w-5 h-5 mr-3" />
                    Engine Error: Connection rejected. Verify your key in Settings.
                </div>
            )}
            <button
              onClick={handleIgnite}
              disabled={status === 'loading' || !input}
              className="w-full h-24 bg-gradient-to-r from-orange-600 via-red-600 to-red-800 text-white font-black text-3xl rounded-3xl shadow-2xl flex items-center justify-center transition-all group active:scale-95 disabled:opacity-50"
            >
              {status === 'loading' ? (
                <div className="flex items-center space-x-4">
                  <Loader2 className="w-10 h-10 animate-spin" />
                  <span>SYNTHESIZING...</span>
                </div>
              ) : (
                <><Flame className="w-10 h-10 mr-4 fill-current group-hover:animate-bounce" /> IGNITE MAX POWER</>
              )}
            </button>
          </div>
        </div>
      </div>

      {result && status === 'success' && (
        <div className="grid lg:grid-cols-12 gap-10 animate-in slide-in-from-bottom-8 duration-1000">
          
          <div className="lg:col-span-8 space-y-10">
            {/* 1. Viral Titles Section */}
            <div className="glass-panel rounded-3xl p-8 border-slate-700/50">
              <h3 className="text-sm font-black text-orange-500 uppercase tracking-widest mb-8 flex items-center">
                <BarChart className="w-5 h-5 mr-3" /> Master Titles
              </h3>
              <div className="space-y-4">
                {result.titles.map((t: any, i: number) => (
                  <div key={i} className="group bg-slate-950 p-6 rounded-2xl border border-slate-800 hover:border-orange-500/50 transition-all flex flex-col gap-3">
                    <div className="flex justify-between items-start">
                       <span className="text-xl font-black text-white leading-tight">{t.text}</span>
                       <div className="bg-orange-500/10 text-orange-400 px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest">{t.score}% VIRAL</div>
                    </div>
                    <p className="text-slate-400 text-xs italic bg-slate-900/50 p-3 rounded-lg border border-white/5">
                        <Trophy className="w-3 h-3 inline mr-2 text-yellow-500" />
                        Algorithm Logic: {t.reason}
                    </p>
                    <button onClick={() => copy(t.text)} className="self-end p-2 opacity-0 group-hover:opacity-100 hover:bg-slate-800 rounded-xl transition-all">
                        <Copy className="w-4 h-4 text-slate-500" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. SEO & Description Section */}
            <div className="glass-panel rounded-3xl p-8 border-blue-500/20 bg-blue-900/5">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-black text-blue-400 uppercase tracking-widest flex items-center">
                    <FileText className="w-5 h-5 mr-3" /> Master Description
                </h3>
                <button onClick={() => copy(result.description)} className="p-2 hover:bg-blue-600/20 rounded-xl text-blue-400 transition-all">
                    <Copy className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-black/60 p-8 rounded-3xl border border-slate-800 text-slate-300 font-mono text-sm leading-relaxed mb-8 whitespace-pre-wrap max-h-64 overflow-y-auto shadow-inner">
                {result.description}
              </div>
              
              <div className="grid sm:grid-cols-2 gap-4">
                {result.keywordStrategy.map((kw: any, i: number) => (
                  <div key={i} className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 flex items-start gap-4">
                     <div className="bg-blue-500/10 p-2 rounded-lg text-blue-400"><CheckCircle2 className="w-4 h-4" /></div>
                     <div>
                        <div className="text-white font-bold mb-1 text-sm">#{kw.word}</div>
                        <div className="text-slate-500 text-[11px] leading-relaxed">{kw.impact}</div>
                     </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Viral Script & Speech Engine (NEW / RESTORED) */}
            <div className="glass-panel rounded-3xl p-8 border-indigo-500/30 bg-indigo-950/10">
               <div className="flex justify-between items-center mb-6">
                  <h3 className="text-sm font-black text-indigo-400 uppercase tracking-widest flex items-center">
                    <FileAudio className="w-5 h-5 mr-3" /> Script & Speech Engine
                  </h3>
                  {!script ? (
                    <button onClick={handleGenerateScript} disabled={isScriptLoading} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black transition-all flex items-center disabled:opacity-50">
                        {isScriptLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Wand2 className="w-4 h-4 mr-2" />}
                        GENERATE SCRIPT
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                         <div className="relative">
                            <button onClick={() => setShowVoiceMenu(!showVoiceMenu)} className="px-4 py-2 bg-slate-900 text-indigo-300 rounded-lg text-xs font-bold border border-indigo-500/20 flex items-center">
                                Voice: {voices.find(v => v.id === selectedVoice)?.name} <ChevronDown className="ml-2 w-3 h-3" />
                            </button>
                            {showVoiceMenu && (
                                <div className="absolute bottom-full mb-2 left-0 w-48 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl z-50">
                                    {voices.map(v => (
                                        <button key={v.id} onClick={() => { setSelectedVoice(v.id); setShowVoiceMenu(false); }} className={`w-full p-3 text-left hover:bg-indigo-600/20 text-xs ${selectedVoice === v.id ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>
                                            <div className="font-bold">{v.name}</div>
                                            <div className="opacity-60 text-[10px]">{v.desc}</div>
                                        </button>
                                    ))}
                                </div>
                            )}
                         </div>
                         <button onClick={handleGenerateSpeech} disabled={isTtsLoading} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black transition-all flex items-center">
                            {isTtsLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Volume2 className="w-4 h-4 mr-2" />}
                            PLAY SPEECH
                         </button>
                    </div>
                  )}
               </div>

               {script && (
                   <div className="space-y-4">
                      <div className="bg-black/60 p-6 rounded-2xl border border-slate-800 text-slate-300 text-sm leading-relaxed max-h-60 overflow-y-auto italic">
                        {script}
                      </div>
                      {audioBufferRef.current && (
                          <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-2xl p-4 flex items-center gap-4">
                              <button onClick={isPlaying ? stopAudio : playAudio} className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                                  {isPlaying ? <Pause /> : <Play className="ml-1" />}
                              </button>
                              <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                                  {isPlaying && <div className="h-full bg-indigo-400 animate-pulse w-full"></div>}
                              </div>
                              <button onClick={handleDownloadAudio} className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-xl flex items-center gap-2 text-xs font-bold">
                                  <Download className="w-4 h-4" /> WAV
                              </button>
                          </div>
                      )}
                   </div>
               )}
            </div>

            {/* 4. Thumbnail Factory */}
            <div className="glass-panel rounded-3xl p-8 border-purple-500/20 bg-purple-900/5">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-black text-purple-400 uppercase tracking-widest flex items-center">
                  <ImageIcon className="w-5 h-5 mr-3" /> Visual Synthesis
                </h3>
                {!generatedThumbnail && (
                   <button onClick={handleGenerateThumbnail} disabled={isThumbGenerating} className="px-8 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-2xl text-xs font-black flex items-center transition-all disabled:opacity-50 shadow-lg shadow-purple-950/20">
                    {isThumbGenerating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Wand2 className="w-4 h-4 mr-2" />}
                    SYNTHESIZE THUMBNAIL HERE
                  </button>
                )}
              </div>
              <div className="aspect-video w-full bg-black/40 rounded-3xl border border-slate-800 overflow-hidden relative flex items-center justify-center shadow-inner">
                {generatedThumbnail ? (
                  <img src={generatedThumbnail} alt="Generated" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center p-12 max-w-lg">
                     <ImageIcon className="w-20 h-20 text-slate-800 mx-auto mb-6 opacity-30" />
                     <p className="text-slate-500 text-sm font-medium italic leading-relaxed"> Visual Concept: "{result.thumbnailPrompt}" </p>
                  </div>
                )}
                {isThumbGenerating && (
                  <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center backdrop-blur-md z-20">
                    <Loader2 className="w-16 h-16 text-purple-500 animate-spin mb-6" />
                    <p className="text-white text-xl font-black animate-pulse tracking-widest">CRAFTING MASTERPIECE...</p>
                  </div>
                )}
                {generatedThumbnail && (
                    <a href={generatedThumbnail} download="viral-max-thumbnail.png" className="absolute bottom-6 right-6 p-4 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-2xl text-white transition-all shadow-xl">
                        <Download className="w-6 h-6" />
                    </a>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-10">
             <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-10 text-center space-y-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-orange-500 shadow-[0_0_15px_orange]"></div>
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Engine Confidence</h3>
                <div className="relative inline-flex items-center justify-center">
                   <div className="text-7xl font-black text-white drop-shadow-2xl">{result.viralProbability}%</div>
                   <div className="absolute -inset-12 bg-orange-500/10 rounded-full blur-[60px] animate-pulse"></div>
                </div>
                <div className="space-y-4">
                    <div className="h-3 bg-slate-800 rounded-full overflow-hidden border border-white/5">
                        <div className="h-full bg-gradient-to-r from-orange-500 via-red-500 to-red-600 transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(249,115,22,0.5)]" style={{ width: `${result.viralProbability}%` }}></div>
                    </div>
                </div>
             </div>

             <div className="glass-panel rounded-[2rem] p-8 border-orange-500/10 space-y-10">
                <div>
                   <h3 className="text-xs font-black text-orange-500 uppercase tracking-widest mb-4 flex items-center"><Target className="w-4 h-4 mr-2" /> Retention Hook</h3>
                   <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-sm text-orange-100 italic leading-relaxed font-medium"> "{result.hookScript}" </div>
                </div>
                <div>
                   <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center"><MessageCircle className="w-4 h-4 mr-2" /> Engagement Trigger</h3>
                   <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-sm text-slate-400 leading-relaxed"> {result.engagementTriggers.pinnedComment} </div>
                </div>
             </div>

             <div className="bg-gradient-to-br from-slate-900 to-black border border-slate-800 rounded-[2rem] p-10">
                <h3 className="text-xs font-black text-white uppercase tracking-widest mb-6 flex items-center"><Info className="w-4 h-4 mr-2 text-orange-500" /> Mastery Intel</h3>
                <p className="text-slate-400 text-sm leading-relaxed"> This blueprint exploitation high-retention patterns found in algorithm leaders. Engineered for CTR velocity. </p>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViralMaxPowerMode;