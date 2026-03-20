import React, { useState, useEffect } from 'react';
import { 
  Video, Sparkles, Download, Share2, 
  Loader2, Zap, Play, Pause, Volume2, 
  VolumeX, Maximize2, Settings, History,
  Film, Clapperboard, MonitorPlay
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Campaign } from '../../types';
import { generateVideoAd } from '../../services/geminiService';

interface VideoTabProps {
  selectedCampaign: Campaign | null;
  isProcessing: boolean;
  setIsProcessing: (b: boolean) => void;
}

export const VideoTab: React.FC<VideoTabProps> = ({ 
  selectedCampaign, 
  isProcessing,
  setIsProcessing
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
  const [videoStatus, setVideoStatus] = useState<'idle' | 'generating' | 'ready'>('idle');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [hasVeoKey, setHasVeoKey] = useState(false);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio?.hasSelectedApiKey) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setHasVeoKey(hasKey);
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
      setHasVeoKey(true);
    }
  };

  if (!selectedCampaign) return null;

  const handleGenerateVideo = async () => {
    if (!hasVeoKey) {
      handleSelectKey();
      return;
    }

    setIsGenerating(true);
    setVideoStatus('generating');
    try {
      const prompt = `Cinematic marketing video for ${selectedCampaign.goal}. High-quality, engaging, professional.`;
      const url = await generateVideoAd(prompt, selectedCampaign.id);
      setGeneratedVideo(url);
      setVideoStatus('ready');
    } catch (error) {
      console.error("Error generating video:", error);
      setVideoStatus('idle');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="bg-zinc-900/30 border border-zinc-800/50 p-8 rounded-[2.5rem] space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight">Video Generation</h2>
            <p className="text-sm text-zinc-500">Produce high-fidelity cinematic video ads using Veo 3.1.</p>
          </div>
          
          <div className="flex items-center gap-4">
            {!hasVeoKey && (
              <button 
                onClick={handleSelectKey}
                className="px-4 py-2 bg-zinc-800 text-zinc-300 rounded-xl hover:bg-zinc-700 transition-colors text-xs font-bold flex items-center gap-2"
              >
                <Settings className="w-3.5 h-3.5" />
                Configure API Key
              </button>
            )}
            <button 
              onClick={handleGenerateVideo}
              disabled={isGenerating}
              className="px-6 py-3 bg-emerald-500 text-black rounded-xl font-bold hover:bg-emerald-400 disabled:opacity-50 transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20"
            >
              {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Generate Video Ad
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="aspect-video bg-black border border-zinc-800 rounded-[2.5rem] overflow-hidden relative group">
              {videoStatus === 'generating' ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center space-y-6 bg-black/80 backdrop-blur-sm z-10">
                  <div className="relative">
                    <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full animate-pulse" />
                    <Loader2 className="w-16 h-16 text-emerald-500 animate-spin relative" />
                  </div>
                  <div className="text-center space-y-2">
                    <h3 className="text-xl font-bold">Veo is Architecting Your Video</h3>
                    <p className="text-sm text-zinc-500 max-w-xs mx-auto">This process typically takes 2-3 minutes as we render high-fidelity frames.</p>
                  </div>
                  <div className="w-48 h-1 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-emerald-500"
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 120, ease: "linear" }}
                    />
                  </div>
                </div>
              ) : generatedVideo ? (
                <>
                  <video 
                    src={generatedVideo} 
                    className="w-full h-full object-cover"
                    autoPlay
                    loop
                    muted={isMuted}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                  />
                  <div className="absolute inset-x-0 bottom-0 p-8 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <button onClick={() => setIsPlaying(!isPlaying)} className="p-3 bg-white text-black rounded-full hover:scale-110 transition-transform">
                        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                      </button>
                      <button onClick={() => setIsMuted(!isMuted)} className="p-3 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors">
                        {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                      </button>
                    </div>
                    <div className="flex items-center gap-4">
                      <button className="p-3 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors">
                        <Download className="w-5 h-5" />
                      </button>
                      <button className="p-3 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors">
                        <Maximize2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6 p-12">
                  <div className="w-24 h-24 bg-zinc-900 rounded-[2.5rem] flex items-center justify-center border border-zinc-800">
                    <Video className="w-10 h-10 text-zinc-700" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold">No Video Generated</h3>
                    <p className="text-zinc-500 max-w-sm mx-auto">Initialize the Video Producer agent to generate a cinematic ad for your campaign goal.</p>
                  </div>
                  <button 
                    onClick={handleGenerateVideo}
                    disabled={isGenerating}
                    className="px-8 py-4 bg-zinc-800 text-zinc-300 rounded-2xl font-bold hover:bg-zinc-700 transition-all flex items-center gap-2"
                  >
                    <Zap className="w-5 h-5" />
                    Start Generation
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-[2rem] p-8 space-y-6">
              <h3 className="font-bold flex items-center gap-2">
                <Clapperboard className="w-4 h-4 text-emerald-500" />
                Video Specs
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-500">Resolution</span>
                  <span className="font-bold">1080p (HD)</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-500">Aspect Ratio</span>
                  <span className="font-bold">16:9 (Landscape)</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-500">Duration</span>
                  <span className="font-bold">~10 Seconds</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-500">AI Model</span>
                  <span className="font-bold text-emerald-500">Veo 3.1 Fast</span>
                </div>
              </div>
            </div>

            <div className="bg-zinc-900/50 border border-zinc-800 rounded-[2rem] p-8 space-y-6">
              <h3 className="font-bold flex items-center gap-2">
                <History className="w-4 h-4 text-emerald-500" />
                Generation Log
              </h3>
              <div className="space-y-4">
                <div className="p-4 bg-black border border-zinc-800 rounded-2xl space-y-2">
                  <div className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Video Producer</div>
                  <p className="text-xs text-zinc-400">Analyzing campaign goal for visual storytelling beats...</p>
                </div>
                {videoStatus === 'generating' && (
                  <div className="p-4 bg-black border border-emerald-500/30 rounded-2xl space-y-2 animate-pulse">
                    <div className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Veo Engine</div>
                    <p className="text-xs text-zinc-400">Rendering high-fidelity frames and applying cinematic lighting...</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
