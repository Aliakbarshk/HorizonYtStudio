import React, { useState, useEffect } from 'react';
import { Layout, Type, Image, TrendingUp, Sparkles, Menu, X, Microscope, Lightbulb, MessageSquare, Radio, Settings as SettingsIcon, Scissors, Flame, Zap, Tag, AudioLines, Globe } from 'lucide-react';
import { View, Theme } from './types';
import TitleGenerator from './components/TitleGenerator';
import SeoOptimizer from './components/SeoOptimizer';
import ThumbnailCreator from './components/ThumbnailCreator';
import TrendResearcher from './components/TrendResearcher';
import ViralAnalyzer from './components/ViralAnalyzer';
import IdeationGenerator from './components/IdeationGenerator';
import CreativePartner from './components/CreativePartner';
import LiveExpert from './components/LiveExpert';
import ShortsLab from './components/ShortsLab';
import TagLab from './components/TagLab';
import SpeechLab from './components/SpeechLab';
import ViralMaxPowerMode from './components/ViralMaxPowerMode';
import TopicResearch from './components/TopicResearch';
import Settings from './components/Settings';
import StartupIntro from './components/StartupIntro';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.VIRAL_MAX_POWER_MODE);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>('default');
  const [showIntro, setShowIntro] = useState(true);

  const handleIntroComplete = () => {
    setShowIntro(false);
  };

  const renderView = () => {
    switch (currentView) {
      case View.VIRAL_MAX_POWER_MODE: return <ViralMaxPowerMode />;
      case View.TOPIC_RESEARCH: return <TopicResearch />;
      case View.TITLES: return <TitleGenerator />;
      case View.SEO_DESCRIPTION: return <SeoOptimizer />;
      case View.THUMBNAIL: return <ThumbnailCreator />;
      case View.TRENDS: return <TrendResearcher />;
      case View.ANALYZER: return <ViralAnalyzer />;
      case View.IDEATION: return <IdeationGenerator />;
      case View.CREATIVE_PARTNER: return <CreativePartner />;
      case View.LIVE_EXPERT: return <LiveExpert />;
      case View.SHORTS_LAB: return <ShortsLab />;
      case View.TAG_LAB: return <TagLab />;
      case View.SPEECH_LAB: return <SpeechLab />;
      case View.SETTINGS: return <Settings currentTheme={theme} setTheme={setTheme} />;
      default: return <ViralMaxPowerMode />;
    }
  };

  const NavItem = ({ view, icon: Icon, label, highlight = false }: { view: View; icon: any; label: string; highlight?: boolean }) => (
    <button
      onClick={() => {
        setCurrentView(view);
        setIsSidebarOpen(false);
      }}
      className={`flex items-center w-full px-6 py-4 text-left transition-all ${
        currentView === view
          ? 'bg-gradient-to-r from-orange-900/40 to-transparent text-orange-300 border-r-4 border-orange-500'
          : highlight 
            ? 'text-orange-500 hover:bg-orange-950/20' 
            : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
      }`}
    >
      <Icon className={`w-5 h-5 mr-3 ${highlight && currentView !== view ? 'animate-pulse' : ''}`} />
      <span className="font-medium tracking-wide">{label}</span>
    </button>
  );

  const getThemeBackground = () => {
    switch(theme) {
      case 'neon': return 'bg-[#000] bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.1),transparent_50%)]';
      case 'midnight': return 'bg-[#020617] bg-[radial-gradient(ellipse_at_top,rgba(30,58,138,0.3),transparent_50%)]';
      case 'ocean': return 'bg-[#0f172a] bg-[radial-gradient(circle_at_bottom_left,rgba(6,182,212,0.15),transparent_40%)]';
      default: return 'bg-[#020617] bg-[radial-gradient(circle_at_15%_50%,rgba(88, 28, 135, 0.15),transparent_25%),radial-gradient(circle_at_85%_30%,rgba(124, 58, 237, 0.15),transparent_25%)]';
    }
  };

  if (showIntro) return <StartupIntro onComplete={handleIntroComplete} />;

  return (
    <div className={`min-h-screen text-slate-100 flex overflow-hidden transition-colors duration-500 ${getThemeBackground()}`}>
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />
      )}

      <aside className={`fixed inset-y-0 left-0 z-30 w-72 glass-panel border-r border-slate-800 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between p-6 h-24 border-b border-slate-800/50">
          <div className="flex items-center space-x-2 text-orange-500 group cursor-default">
            <div className="relative p-2 bg-orange-500/10 rounded-xl border border-orange-500/20 overflow-hidden">
              <Zap className="w-6 h-6 animate-[thunder-flicker-logo_3s_infinite]" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white font-[Space_Grotesk]">Horizon Studio</span>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-slate-400"><X className="w-6 h-6" /></button>
        </div>

        <nav className="mt-6 space-y-1 overflow-y-auto max-h-[calc(100vh-220px)]">
          <NavItem view={View.VIRAL_MAX_POWER_MODE} icon={Flame} label="Viral MAX POWER" highlight={true} />
          <NavItem view={View.TOPIC_RESEARCH} icon={Globe} label="Topic Research" />
          <NavItem view={View.CREATIVE_PARTNER} icon={MessageSquare} label="Creative Partner" />
          <NavItem view={View.LIVE_EXPERT} icon={Radio} label="Live Expert Call" />
          <div className="my-4 border-t border-slate-800/50 mx-6"></div>
          <NavItem view={View.SHORTS_LAB} icon={Scissors} label="Shorts Optimizer" />
          <NavItem view={View.TAG_LAB} icon={Tag} label="Viral Tag Lab" />
          <NavItem view={View.SPEECH_LAB} icon={AudioLines} label="AI Speech Lab" />
          <NavItem view={View.IDEATION} icon={Lightbulb} label="Idea to Video" />
          <NavItem view={View.ANALYZER} icon={Microscope} label="Viral Analyzer" />
          <NavItem view={View.TITLES} icon={Type} label="Viral Titles" />
          <NavItem view={View.THUMBNAIL} icon={Image} label="Visual Master" />
          <NavItem view={View.SEO_DESCRIPTION} icon={Layout} label="SEO & Desc" />
          <NavItem view={View.TRENDS} icon={TrendingUp} label="Trend Research" />
          <div className="my-4 border-t border-slate-800/50 mx-6"></div>
          <NavItem view={View.SETTINGS} icon={SettingsIcon} label="Settings" />
        </nav>

        <div className="absolute bottom-0 w-full p-8 border-t border-slate-800/50 bg-[#020617]/90 backdrop-blur-md">
          <div className="flex flex-col items-center space-y-2">
            <div className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em] mb-1">PRO EDITION</div>
            <div className="text-xs text-white font-black tracking-widest text-center">
              DEVELOPED BY <br/>
              <span className="text-orange-500">SHAIKH ALIAKBAR</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <header className="lg:hidden flex items-center p-4 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md">
          <button onClick={() => setIsSidebarOpen(true)} className="text-slate-400 mr-4"><Menu className="w-6 h-6" /></button>
          <span className="font-bold text-lg">Horizon Studio</span>
        </header>
        <div className="flex-1 overflow-y-auto p-4 md:p-8 relative">
           <div className="relative z-10 max-w-6xl mx-auto h-full">{renderView()}</div>
        </div>
      </main>

      <style>{`
        @keyframes thunder-flicker-logo {
            0%, 90%, 100% { filter: drop-shadow(0 0 0px transparent); color: #f97316; }
            92% { filter: drop-shadow(0 0 12px white); color: white; transform: scale(1.1); }
            94% { filter: drop-shadow(0 0 4px white); color: #fed7aa; transform: scale(1.05); }
            96% { filter: drop-shadow(0 0 18px white); color: white; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
};

export default App;