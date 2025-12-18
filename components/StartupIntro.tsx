import React, { useState, useEffect, useRef } from 'react';
import { Zap, Sparkles } from 'lucide-react';

interface StartupIntroProps {
  onComplete: () => void;
}

const StartupIntro: React.FC<StartupIntroProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'black' | 'thunder' | 'logo' | 'ready'>('black');
  const audioContextRef = useRef<AudioContext | null>(null);

  // Pleasing High-fidelity Digital "Ting"
  const playStartupSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = ctx;

      // Clean Sine Wave Ping
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1000, ctx.currentTime);
      
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch (e) {
      console.warn("Audio Context blocked", e);
    }
  };

  useEffect(() => {
    const sequence = async () => {
      await new Promise(r => setTimeout(r, 600));
      setPhase('thunder');
      playStartupSound();
      await new Promise(r => setTimeout(r, 150));
      setPhase('logo');
      await new Promise(r => setTimeout(r, 2200));
      setPhase('ready');
    };
    sequence();
  }, []);

  return (
    <div className={`fixed inset-0 z-[100] bg-[#020617] flex flex-col items-center justify-center overflow-hidden transition-all duration-1000 ${phase === 'thunder' ? 'shake-screen' : ''}`}>
      
      <div className="absolute inset-0 overflow-hidden">
        <div className={`absolute top-0 left-0 w-full h-full bg-gradient-to-b from-blue-900/10 to-transparent transition-opacity duration-1000 ${phase !== 'black' ? 'opacity-100' : 'opacity-0'}`} />
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-orange-600/5 rounded-full blur-[150px] transition-all duration-[2s] ${phase === 'logo' || phase === 'ready' ? 'scale-110 opacity-100' : 'scale-50 opacity-0'}`} />
      </div>

      <div className={`absolute inset-0 bg-white transition-opacity duration-100 pointer-events-none z-50 ${phase === 'thunder' ? 'opacity-40' : 'opacity-0'}`} />

      <div className={`relative z-10 flex flex-col items-center transition-all duration-1000 ${phase === 'logo' || phase === 'ready' ? 'opacity-100 scale-100 blur-0' : 'opacity-0 scale-75 blur-2xl'}`}>
        
        <div className="relative mb-10 group">
            <div className={`absolute -inset-10 bg-orange-500/20 rounded-full blur-3xl transition-all duration-1000 ${phase === 'logo' || phase === 'ready' ? 'scale-125 opacity-100 animate-pulse' : 'scale-0 opacity-0'}`} />
            <div className="relative p-10 bg-gradient-to-br from-orange-500 via-red-600 to-red-800 rounded-[3rem] shadow-[0_0_80px_rgba(249,115,22,0.4)] border border-white/10 flex items-center justify-center">
                <Zap className="w-28 h-28 text-white fill-current animate-[thunder-flicker_4s_infinite]" />
            </div>
        </div>

        <div className="text-center space-y-4">
            <h1 className="text-8xl font-black text-white tracking-tighter flex items-center justify-center">
                <span className="bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-400">HORIZON</span>
                <span className="text-orange-500 ml-5 drop-shadow-[0_0_20px_rgba(249,115,22,0.6)]">YT</span>
            </h1>
            <p className="text-slate-400 text-3xl font-light tracking-[0.4em] uppercase opacity-80">
                PRO STUDIO
            </p>
        </div>

        <div className={`mt-20 transition-all duration-1000 transform ${phase === 'ready' ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}>
            <button
                onClick={onComplete}
                className="group relative px-14 py-7 bg-white text-slate-950 font-black text-3xl rounded-3xl shadow-[0_30px_70px_rgba(0,0,0,0.6)] transition-all hover:scale-110 active:scale-95"
            >
                <div className="absolute -inset-1 bg-gradient-to-r from-orange-600 to-red-600 rounded-3xl blur opacity-30 group-hover:opacity-80 transition-opacity" />
                <span className="relative flex items-center uppercase">
                    Launch Master Engine <Sparkles className="w-8 h-8 ml-5 text-orange-600" />
                </span>
            </button>
            <p className="mt-10 text-slate-500 text-sm font-black uppercase tracking-[0.5em] text-center opacity-60">
                Developed by Shaikh Aliakbar
            </p>
        </div>
      </div>

      <style>{`
        @keyframes thunder-flicker {
            0%, 90%, 100% { filter: drop-shadow(0 0 0px transparent); color: white; }
            92% { filter: drop-shadow(0 0 25px white); color: #fff; transform: scale(1.15); }
            94% { filter: drop-shadow(0 0 8px white); color: #fed7aa; transform: scale(1.08); }
            96% { filter: drop-shadow(0 0 35px white); color: white; transform: scale(1.25); }
        }
        
        @keyframes screen-shake {
            0% { transform: translate(0,0); }
            10% { transform: translate(-10px, -10px); }
            20% { transform: translate(10px, 10px); }
            30% { transform: translate(-10px, 10px); }
            40% { transform: translate(10px, -10px); }
            50% { transform: translate(-10px, -10px); }
            100% { transform: translate(0,0); }
        }

        .shake-screen {
            animation: screen-shake 0.3s cubic-bezier(.36,.07,.19,.97) both;
        }
      `}</style>
    </div>
  );
};

export default StartupIntro;