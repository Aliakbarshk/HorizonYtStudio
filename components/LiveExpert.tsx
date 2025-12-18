
import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Phone, PhoneOff, BarChart2, Radio } from 'lucide-react';
import { getClient, decode, decodeAudioData, encode } from '../services/geminiService';
import { LiveServerMessage, Modality } from '@google/genai';

const LiveExpert: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [status, setStatus] = useState<'idle' | 'connecting' | 'active' | 'error'>('idle');
  const [volume, setVolume] = useState(0);

  // Refs for audio handling
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  const outputContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Guideline: Manual encoding for PCM data
  const createBlob = (data: Float32Array): any => {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  };

  const startCall = async () => {
    setStatus('connecting');
    try {
      // Setup Audio Contexts
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      inputContextRef.current = inputCtx;
      outputContextRef.current = outputCtx;

      // Get Mic Stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Connect to Live API using dynamic client
      const ai = getClient();
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
            responseModalities: [Modality.AUDIO],
            systemInstruction: "You are an elite YouTube Strategist & Consultant. Talk to the user about their video ideas, analyze trends, and give harsh but fair advice to make their content go viral. Keep responses concise and conversational.",
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
            },
        },
        callbacks: {
          onopen: () => {
            console.log("Live Session Opened");
            setStatus('active');
            setIsActive(true);
            
            // Setup Input Processing
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;

            processor.onaudioprocess = (e) => {
              if (isMuted) return;
              const inputData = e.inputBuffer.getChannelData(0);
              
              // Simple volume visualization
              let sum = 0;
              for(let i=0; i<inputData.length; i++) sum += inputData[i] * inputData[i];
              setVolume(Math.sqrt(sum / inputData.length) * 100);

              const pcmBlob = createBlob(inputData);
              // CRITICAL: Solely rely on sessionPromise resolves and then call `session.sendRealtimeInput`
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(processor);
            processor.connect(inputCtx.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            // Handle Output Audio
            const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && outputContextRef.current) {
                const ctx = outputContextRef.current;
                const buffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
                
                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
                
                const source = ctx.createBufferSource();
                source.buffer = buffer;
                source.connect(ctx.destination);
                
                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += buffer.duration;
                
                source.addEventListener('ended', () => sourcesRef.current.delete(source));
                sourcesRef.current.add(source);
            }

            // Handle Interruption
            if (msg.serverContent?.interrupted) {
                sourcesRef.current.forEach(s => {
                  try { s.stop(); } catch(e) {}
                });
                sourcesRef.current.clear();
                nextStartTimeRef.current = 0;
            }
          },
          onclose: () => {
            endCall();
          },
          onerror: (e) => {
            console.error(e);
            setStatus('error');
          }
        }
      });
      
      sessionPromiseRef.current = sessionPromise;

    } catch (e) {
      console.error("Failed to start call", e);
      setStatus('error');
    }
  };

  const endCall = () => {
    setIsActive(false);
    setStatus('idle');
    setVolume(0);

    // Stop streams and contexts
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (inputContextRef.current) inputContextRef.current.close();
    if (outputContextRef.current) outputContextRef.current.close();
    
    if (processorRef.current) processorRef.current.disconnect();
    
    // Close session if exists
    if (sessionPromiseRef.current) {
      sessionPromiseRef.current.then(session => {
        try { session.close(); } catch(e) {}
      });
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-8">
        
        <div>
           <h2 className="text-3xl font-bold text-white mb-2">Live Strategy Session</h2>
           <p className="text-slate-400">Talk directly to an AI YouTube Expert. Discuss ideas, get roast feedback, and analyze trends in real-time.</p>
        </div>

        {/* Visualizer Circle */}
        <div className="relative w-64 h-64 mx-auto flex items-center justify-center">
            {/* Ripples */}
            {status === 'active' && (
                <>
                    <div className="absolute inset-0 bg-purple-500/20 rounded-full animate-ping" style={{ animationDuration: '3s' }}></div>
                    <div className="absolute inset-4 bg-purple-500/30 rounded-full animate-ping" style={{ animationDuration: '2s' }}></div>
                </>
            )}
            
            {/* Core Circle */}
            <div className={`
                relative z-10 w-40 h-40 rounded-full flex items-center justify-center transition-all duration-500
                ${status === 'active' ? 'bg-gradient-to-br from-purple-600 to-indigo-600 shadow-[0_0_50px_rgba(124,58,237,0.5)]' : 'bg-slate-800 border-2 border-slate-700'}
                ${status === 'connecting' ? 'animate-pulse' : ''}
                ${status === 'error' ? 'border-red-500 bg-red-900/20' : ''}
            `}
            style={{
                transform: status === 'active' ? `scale(${1 + Math.min(volume/100, 0.2)})` : 'scale(1)'
            }}
            >
                {status === 'active' ? (
                    <BarChart2 className="w-16 h-16 text-white" />
                ) : (
                    <Radio className="w-16 h-16 text-slate-500" />
                )}
            </div>
        </div>

        {/* Status Text */}
        <div className="h-8">
            {status === 'connecting' && <span className="text-purple-400 font-mono animate-pulse">ESTABLISHING UPLINK...</span>}
            {status === 'active' && <span className="text-green-400 font-mono flex items-center justify-center"><div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"/> LIVE CONNECTION</span>}
            {status === 'error' && <span className="text-red-400 font-mono">CONNECTION FAILED</span>}
            {status === 'idle' && <span className="text-slate-500 font-mono">READY TO CALL</span>}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6">
            {!isActive ? (
                <button 
                    onClick={startCall}
                    className="flex flex-col items-center gap-2 group"
                >
                    <div className="w-16 h-16 rounded-full bg-green-500 hover:bg-green-400 text-white flex items-center justify-center transition-all shadow-lg group-hover:scale-110">
                        <Phone className="w-8 h-8" />
                    </div>
                    <span className="text-sm font-medium text-slate-300 group-hover:text-white">Start Call</span>
                </button>
            ) : (
                <>
                    <button 
                        onClick={toggleMute}
                        className={`w-14 h-14 rounded-full flex items-center justify-center transition-all border ${isMuted ? 'bg-white text-slate-900 border-white' : 'bg-slate-800 text-white border-slate-700 hover:bg-slate-700'}`}
                    >
                        {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                    </button>

                    <button 
                        onClick={endCall}
                        className="w-20 h-20 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transition-all shadow-lg hover:scale-105"
                    >
                        <PhoneOff className="w-10 h-10" />
                    </button>
                </>
            )}
        </div>

      </div>
    </div>
  );
};

export default LiveExpert;
