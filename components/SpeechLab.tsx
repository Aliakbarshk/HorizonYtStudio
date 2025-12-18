import React, { useState, useRef } from 'react';
import { Volume2, Play, Pause, Loader2, Sparkles, Wand2, Copy, FileText, ChevronDown, RefreshCw, AudioLines, Upload, Download, Mic } from 'lucide-react';
import { textToSpeech, enhanceScript, transcribeAndEnhance, audioBufferToWav } from '../services/geminiService';

const SpeechLab: React.FC = () => {
  const [text, setText] = useState('');
  const [isTtsLoading, setIsTtsLoading] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState('Kore');
  const [showVoiceMenu, setShowVoiceMenu] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const audioBufferRef = useRef<AudioBuffer | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const voices = [
    { name: 'John', id: 'Fenrir', desc: 'Deep & Authoritative' },
    { name: 'Alex', id: 'Zephyr', desc: 'Energetic & Youthful' },
    { name: 'Steve', id: 'Puck', desc: 'Casual & Friendly' },
    { name: 'Rosa', id: 'Kore', desc: 'Clear & Professional' },
  ];

  const handleEnhance = async () => {
    if (!text.trim()) return;
    setIsEnhancing(true);
    try {
      const enhanced = await enhanceScript(text);
      setText(enhanced);
    } catch (e) { alert('Enhancement failed.'); }
    finally { setIsEnhancing(false); }
  };

  const handleGenerate = async () => {
    if (!text.trim()) return;
    setIsTtsLoading(true);
    stopAudio();
    try {
      const buffer = await textToSpeech(text, selectedVoice);
      audioBufferRef.current = buffer;
      playAudio();
    } catch (e) { alert('Speech generation failed.'); }
    finally { setIsTtsLoading(false); }
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsTranscribing(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Audio = (reader.result as string).split(',')[1];
        const enhancedScript = await transcribeAndEnhance(base64Audio, file.type);
        setText(enhancedScript);
        setIsTranscribing(false);
      };
      reader.readAsDataURL(file);
    } catch (e) {
      console.error(e);
      alert('Transcription failed.');
      setIsTranscribing(false);
    }
  };

  const handleDownload = () => {
    if (!audioBufferRef.current) return;
    const wavBlob = audioBufferToWav(audioBufferRef.current);
    const url = URL.createObjectURL(wavBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `voiceover_${selectedVoice}.wav`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const playAudio = () => {
    if (!audioBufferRef.current) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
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
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current = null;
    }
    setIsPlaying(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
          <AudioLines className="w-8 h-8 mr-3 text-indigo-500" />
          AI Speech Lab
        </h1>
        <p className="text-slate-400">Transcribe audio, enhance scripts, and generate professional downloadable voiceovers.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="glass-panel rounded-2xl p-6 border-indigo-500/20">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-white flex items-center">
                <FileText className="w-5 h-5 mr-2 text-indigo-400" />
                Scripting Engine
                </h2>
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs flex items-center text-indigo-400 hover:text-indigo-300 transition-colors bg-indigo-950/30 px-3 py-1.5 rounded-lg border border-indigo-800/30"
                >
                    {isTranscribing ? <Loader2 className="w-3 h-3 animate-spin mr-2" /> : <Mic className="w-3 h-3 mr-2" />}
                    Transcribe Raw Audio
                </button>
                <input ref={fileInputRef} type="file" accept="audio/*" className="hidden" onChange={handleAudioUpload} />
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste script OR upload raw audio above to generate a viral voiceover..."
              className="w-full h-72 glass-input rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none text-sm leading-relaxed"
            />
            <div className="mt-4 flex gap-3">
              <button
                onClick={handleEnhance}
                disabled={isEnhancing || isTranscribing || !text.trim()}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center border border-slate-700"
              >
                {isEnhancing ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Wand2 className="w-5 h-5 mr-2 text-indigo-400" />}
                Enhance Script
              </button>
              <button
                onClick={() => { setText(''); audioBufferRef.current = null; }}
                className="p-3 bg-slate-900 text-slate-500 rounded-xl hover:text-red-400 transition-colors"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel rounded-2xl p-6 border-indigo-500/20 h-full flex flex-col justify-between">
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-white mb-4 flex items-center">
                <Volume2 className="w-5 h-5 mr-2 text-indigo-400" />
                Voice Selection
              </h2>
              
              <div className="relative">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Available Speakers</label>
                <button 
                  onClick={() => setShowVoiceMenu(!showVoiceMenu)}
                  className="w-full py-4 px-5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold flex items-center justify-between transition-all border border-slate-800"
                >
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-indigo-500 mr-3 animate-pulse" />
                    <span>Voice: {voices.find(v => v.id === selectedVoice)?.name}</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 transition-transform ${showVoiceMenu ? 'rotate-180' : ''}`} />
                </button>
                
                {showVoiceMenu && (
                  <div className="absolute top-full mt-2 left-0 w-full bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl z-50 animate-in slide-in-from-top-2">
                    {voices.map(v => (
                      <button 
                        key={v.id}
                        onClick={() => { setSelectedVoice(v.id); setShowVoiceMenu(false); }}
                        className={`w-full p-4 text-left hover:bg-indigo-600/20 transition-all border-b border-slate-800 last:border-0 ${selectedVoice === v.id ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                      >
                        <div className="text-sm font-bold">{v.name}</div>
                        <div className="text-[10px] opacity-60">{v.desc}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={handleGenerate}
                disabled={isTtsLoading || !text.trim()}
                className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-lg transition-all shadow-xl shadow-indigo-950/40 flex items-center justify-center gap-3"
              >
                {isTtsLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6" />}
                GENERATE & PREVIEW
              </button>
            </div>

            {audioBufferRef.current && (
              <div className="mt-8 bg-black/40 border border-indigo-500/20 rounded-2xl p-6 space-y-4 animate-in zoom-in-95">
                <div className="flex items-center gap-6">
                    <button 
                    onClick={isPlaying ? stopAudio : playAudio}
                    className="w-16 h-16 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-500 transition-all shadow-lg"
                    >
                    {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
                    </button>
                    <div className="flex-1">
                    <div className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-1">Speaker: {voices.find(v => v.id === selectedVoice)?.name}</div>
                    <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                        {isPlaying && <div className="h-full bg-indigo-500 animate-[pulse_1.5s_infinite] w-full"></div>}
                    </div>
                    </div>
                </div>
                <button 
                  onClick={handleDownload}
                  className="w-full py-4 bg-white text-slate-950 rounded-xl font-black text-sm flex items-center justify-center gap-2 hover:bg-slate-200 transition-all"
                >
                  <Download className="w-5 h-5" /> DOWNLOAD VOICE OVER (.WAV)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpeechLab;