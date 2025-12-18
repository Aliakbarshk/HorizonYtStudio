import React, { useState, useRef } from 'react';
import { Image as ImageIcon, Upload, Loader2, Download, Wand2, Sparkles, X, Shuffle, UserCog, RefreshCcw, Smile, PlusCircle, Trash2, Type, Palette, Zap, Pencil, Layers } from 'lucide-react';
import { generateThumbnail, generateThumbnailPromptFromTitle, editThumbnail } from '../services/geminiService';
import { saveToHistory } from '../services/storageService';

const ThumbnailCreator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'create' | 'edit' | 'remix' | 'swap'>('create');
  const [title, setTitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [editInstruction, setEditInstruction] = useState('');
  const [mandatoryItems, setMandatoryItems] = useState('');
  
  // Styles
  const [textOverlay, setTextOverlay] = useState('');
  const [style, setStyle] = useState('Hyper-Realistic');
  const [lighting, setLighting] = useState('Cinematic');
  
  const [remixReplaceCharacter, setRemixReplaceCharacter] = useState(false);
  const [swapMode, setSwapMode] = useState<'identity' | 'variant'>('identity');

  // Images
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [characterRefImage, setCharacterRefImage] = useState<string | null>(null);
  const [characterRefMime, setCharacterRefMime] = useState<string>('');

  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const charRefInputRef = useRef<HTMLInputElement>(null);

  const styles = ["Hyper-Realistic", "3D Render (Blender)", "Anime/Manga", "Comic Book", "Minimalist Vector", "Horror/Dark", "Oil Painting", "Neon Cyberpunk"];
  const lightingOptions = ["Cinematic", "Studio Lighting", "Natural Sunlight", "Neon/Glow", "Dark & Moody", "High Contrast", "Soft & Dreamy"];

  const processFile = (file: File, isCharacterRef: boolean = false) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      if (isCharacterRef) {
        setCharacterRefMime(file.type);
        setCharacterRefImage(base64String);
      } else {
        setMimeType(file.type);
        setSelectedImage(base64String);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, isCharacterRef: boolean = false) => {
    const file = event.target.files?.[0];
    if (file) processFile(file, isCharacterRef);
  };

  const handleAutoPrompt = async () => {
    if (!title) return;
    setIsGeneratingPrompt(true);
    try {
      const newPrompt = await generateThumbnailPromptFromTitle(title);
      setPrompt(newPrompt);
    } catch (e) {} finally {
      setIsGeneratingPrompt(false);
    }
  };

  const handleReset = () => {
    setPrompt('');
    setTitle('');
    setEditInstruction('');
    setMandatoryItems('');
    setTextOverlay('');
    setSelectedImage(null);
    setCharacterRefImage(null);
    setGeneratedImage(null);
  };

  const handleGenerate = async () => {
    if (activeTab === 'create' && !prompt && !title) return;
    if (activeTab === 'edit' && (!selectedImage || !editInstruction)) return;

    setIsLoading(true);
    try {
      if (activeTab === 'edit' && selectedImage) {
          const base64Data = selectedImage.split(',')[1];
          const result = await editThumbnail(base64Data, mimeType, editInstruction);
          setGeneratedImage(result);
          setIsLoading(false);
          return;
      }

      let finalPrompt = prompt;
      if (activeTab === 'create' && !finalPrompt && title) {
        finalPrompt = await generateThumbnailPromptFromTitle(title);
        setPrompt(finalPrompt);
      }

      const base64Data = selectedImage ? selectedImage.split(',')[1] : undefined;
      const charRefData = characterRefImage ? characterRefImage.split(',')[1] : undefined;
      let characterMode: 'keep' | 'swap_identity' | 'variant' = 'keep';
      
      if (activeTab === 'remix') characterMode = remixReplaceCharacter ? 'swap_identity' : 'keep';
      else if (activeTab === 'swap') characterMode = swapMode === 'identity' ? 'swap_identity' : 'variant';

      const mode = activeTab === 'create' ? 'standard' : activeTab;
      const result = await generateThumbnail(finalPrompt, base64Data, mimeType, mode, characterMode, mandatoryItems, charRefData, characterRefMime, textOverlay, style, lighting);
      setGeneratedImage(result);
    } catch (error) {
      alert('Action failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start">
        <div>
            <h1 className="text-3xl font-bold text-white mb-2">Visual Master</h1>
            <p className="text-slate-400">Superior 16:9 thumbnail synthesis and editing engine.</p>
        </div>
        <button onClick={handleReset} className="text-xs text-slate-500 hover:text-red-400 flex items-center transition-colors">
            <Trash2 className="w-4 h-4 mr-1" /> Reset All
        </button>
      </div>

      <div className="flex flex-wrap gap-2 bg-slate-900/50 p-1.5 rounded-2xl border border-slate-800 w-fit">
        {[
          { id: 'create', label: 'Synthesize', icon: Wand2 },
          { id: 'edit', label: 'Visual Editor', icon: Layers },
          { id: 'remix', label: 'Remix', icon: Shuffle },
          { id: 'swap', label: 'Swap', icon: UserCog }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id as any); setGeneratedImage(null); }}
            className={`flex items-center px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === tab.id ? 'bg-purple-600 text-white shadow-xl' : 'text-slate-400 hover:text-white'}`}
          >
            <tab.icon className="w-4 h-4 mr-2" /> {tab.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel rounded-3xl p-6 space-y-6">
             {activeTab === 'create' && (
               <div className="animate-in fade-in">
                  <label className="block text-sm font-bold text-slate-300 mb-2">Topic (Optional)</label>
                  <div className="flex gap-2">
                     <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. My survival journey..." className="w-full glass-input rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm" />
                     <button onClick={handleAutoPrompt} disabled={!title || isGeneratingPrompt} className="bg-slate-800 hover:bg-slate-700 text-purple-400 p-3 rounded-xl disabled:opacity-50">
                        {isGeneratingPrompt ? <Loader2 className="w-5 h-5 animate-spin"/> : <Sparkles className="w-5 h-5"/>}
                     </button>
                  </div>
               </div>
             )}

             {(activeTab !== 'create') && (
               <div>
                  <label className="block text-sm font-bold text-slate-300 mb-2">Source Image (Required)</label>
                  <div onClick={() => fileInputRef.current?.click()} className={`cursor-pointer border-2 border-dashed rounded-2xl p-6 text-center bg-slate-950/50 relative border-slate-700 hover:border-purple-500 transition-all`}>
                      {selectedImage ? (
                          <div className="relative group">
                              <img src={selectedImage} alt="Source" className="w-full h-32 object-cover rounded-xl" />
                              <button onClick={(e) => { e.stopPropagation(); setSelectedImage(null); }} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg"><X className="w-3 h-3" /></button>
                          </div>
                      ) : (
                          <div className="flex flex-col items-center text-slate-500 py-4">
                              <Upload className="w-8 h-8 mb-2" />
                              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select Base</span>
                          </div>
                      )}
                      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, false)} />
                  </div>
               </div>
             )}

             {activeTab === 'edit' && (
                 <div className="animate-in fade-in space-y-4">
                    <label className="block text-sm font-bold text-slate-300">Editor Instruction</label>
                    <textarea value={editInstruction} onChange={(e) => setEditInstruction(e.target.value)} placeholder="e.g. 'Place a red circle around the face', 'Add a shocked character on the right', 'Put the Twitter logo behind the person'..." className="w-full h-32 glass-input rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none text-sm" />
                 </div>
             )}

             {activeTab !== 'edit' && (
                 <>
                    <div>
                        <label className="block text-sm font-bold text-slate-300 mb-2">Visual Instructions</label>
                        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Describe the scene in detail..." className="w-full h-24 glass-input rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none text-sm leading-relaxed" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <select value={style} onChange={(e) => setStyle(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-xs text-white">
                            {styles.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <select value={lighting} onChange={(e) => setLighting(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-xs text-white">
                            {lightingOptions.map(l => <option key={l} value={l}>{l}</option>)}
                        </select>
                    </div>
                 </>
             )}

             <button onClick={handleGenerate} disabled={isLoading} className="w-full bg-gradient-to-r from-purple-600 to-pink-600 py-4 rounded-2xl font-black text-lg text-white shadow-xl disabled:opacity-50 uppercase tracking-widest active:scale-95 transition-all">
                {isLoading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : <><Sparkles className="w-5 h-5 inline mr-2" /> Launch Action</>}
             </button>
          </div>
        </div>

        <div className="lg:col-span-2">
            <div className="glass-panel rounded-3xl p-6 h-fit sticky top-8">
                <div className="flex items-center justify-between mb-4">
                     <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Master Studio Output (16:9)</h3>
                     {generatedImage && (
                         <div className="flex items-center gap-2">
                             <a href={generatedImage} download="master_output.png" className="text-xs bg-white text-slate-950 px-4 py-1.5 rounded-lg font-black uppercase">Download</a>
                         </div>
                     )}
                </div>
                <div className="aspect-video w-full bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden flex items-center justify-center relative shadow-inner">
                    {generatedImage ? (
                        <img src={generatedImage} alt="Output" className="w-full h-full object-cover" />
                    ) : (
                        <div className="text-center text-slate-600">
                            <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
                            <p className="text-sm font-bold uppercase tracking-widest opacity-30">Synthesizing Masterpiece...</p>
                        </div>
                    )}
                    {isLoading && (
                        <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center backdrop-blur-sm z-10">
                            <Loader2 className="w-12 h-12 text-purple-500 animate-spin mb-2" />
                            <p className="text-white text-xs font-black uppercase animate-pulse">Engaging Intelligence...</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ThumbnailCreator;