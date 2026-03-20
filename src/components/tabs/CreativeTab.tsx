import React, { useState } from 'react';
import { 
  Beaker, ImageIcon, Layout, Code, Sparkles, 
  Download, Share2, Rocket, Loader2, Zap, 
  CheckCircle2, AlertCircle, Copy, ExternalLink,
  Palette, Type as TypeIcon, MousePointer2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Campaign } from '../../types';
import { generateAdImage, generateLandingPage, generateAdSchema } from '../../services/geminiService';

interface CreativeTabProps {
  selectedCampaign: Campaign | null;
  isProcessing: boolean;
  setIsProcessing: (b: boolean) => void;
}

export const CreativeTab: React.FC<CreativeTabProps> = ({ 
  selectedCampaign, 
  isProcessing,
  setIsProcessing
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'copy' | 'visuals' | 'funnel' | 'schema'>('copy');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [landingPage, setLandingPage] = useState<any>(null);
  const [adSchema, setAdSchema] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  if (!selectedCampaign) return null;

  const variants = JSON.parse(selectedCampaign.variants || "{}");

  const handleGenerateImage = async () => {
    setIsGenerating(true);
    try {
      const prompt = `Marketing ad for ${selectedCampaign.goal}. Style: Professional, high-conversion.`;
      const url = await generateAdImage(prompt, selectedCampaign.id);
      setGeneratedImage(url);
    } catch (error) {
      console.error("Error generating image:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateFunnel = async () => {
    setIsGenerating(true);
    try {
      const data = await generateLandingPage(selectedCampaign.goal, selectedCampaign.id);
      setLandingPage(data);
    } catch (error) {
      console.error("Error generating funnel:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateSchema = async () => {
    setIsGenerating(true);
    try {
      const data = await generateAdSchema(selectedCampaign.goal, variants, selectedCampaign.id);
      setAdSchema(data);
    } catch (error) {
      console.error("Error generating schema:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="bg-zinc-900/30 border border-zinc-800/50 p-8 rounded-[2.5rem] space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight">Creative Lab</h2>
            <p className="text-sm text-zinc-500">Orchestrate your visual and textual offensive across all platforms.</p>
          </div>
          
          <div className="flex bg-black/40 p-1.5 rounded-2xl border border-zinc-800/50">
            {[
              { id: 'copy', label: 'Ad Copy', icon: Beaker },
              { id: 'visuals', label: 'Visuals', icon: ImageIcon },
              { id: 'funnel', label: 'Funnel', icon: Layout },
              { id: 'schema', label: 'Schema', icon: Code },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeSubTab === tab.id 
                    ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20' 
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="min-h-[500px]">
          <AnimatePresence mode="wait">
            {activeSubTab === 'copy' && (
              <motion.div 
                key="copy"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
              >
                {Object.entries(variants).map(([key, variant]: [string, any]) => (
                  <div key={key} className="group relative bg-black border border-zinc-800 rounded-[2rem] p-8 space-y-6 hover:border-emerald-500/30 transition-all">
                    <div className="flex items-center justify-between">
                      <div className="px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                        {variant.format || key}
                      </div>
                      <div className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
                        {variant.trigger}
                      </div>
                    </div>
                    <p className="text-sm text-zinc-300 leading-relaxed italic">
                      "{variant.copy}"
                    </p>
                    <div className="pt-4 flex items-center justify-between">
                      <button className="text-xs font-bold text-zinc-500 hover:text-emerald-500 flex items-center gap-2 transition-colors">
                        <Copy className="w-3.5 h-3.5" />
                        Copy Text
                      </button>
                      <div className="flex gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        <div className="w-2 h-2 rounded-full bg-emerald-500/30" />
                        <div className="w-2 h-2 rounded-full bg-emerald-500/30" />
                      </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {activeSubTab === 'visuals' && (
              <motion.div 
                key="visuals"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-black border border-zinc-800 rounded-[2rem] p-8 space-y-6">
                    <div className="space-y-2">
                      <h3 className="text-lg font-bold">Image Generator</h3>
                      <p className="text-sm text-zinc-500">Generate high-conversion visual assets based on your campaign goal.</p>
                    </div>
                    <div className="p-6 bg-zinc-900/50 border border-zinc-800 rounded-2xl space-y-4">
                      <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest">AI Prompt</div>
                      <p className="text-sm text-zinc-400 italic">"Professional marketing ad for {selectedCampaign.goal}. Style: Professional, high-conversion."</p>
                    </div>
                    <button 
                      onClick={handleGenerateImage}
                      disabled={isGenerating}
                      className="w-full py-4 bg-emerald-500 text-black rounded-2xl font-bold hover:bg-emerald-400 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                    >
                      {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                      Generate Visual Asset
                    </button>
                  </div>

                  <div className="aspect-square bg-black border border-zinc-800 rounded-[2rem] overflow-hidden flex items-center justify-center relative group">
                    {generatedImage ? (
                      <>
                        <img src={generatedImage} alt="Generated Ad" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                          <button className="p-3 bg-white text-black rounded-full hover:scale-110 transition-transform">
                            <Download className="w-5 h-5" />
                          </button>
                          <button className="p-3 bg-white text-black rounded-full hover:scale-110 transition-transform">
                            <Share2 className="w-5 h-5" />
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="text-center space-y-4">
                        <div className="w-16 h-16 bg-zinc-900 rounded-3xl flex items-center justify-center mx-auto border border-zinc-800">
                          <ImageIcon className="w-8 h-8 text-zinc-700" />
                        </div>
                        <p className="text-sm text-zinc-600 font-medium">No image generated yet</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeSubTab === 'funnel' && (
              <motion.div 
                key="funnel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                {!landingPage ? (
                  <div className="bg-black border border-zinc-800 rounded-[2rem] p-12 text-center space-y-8">
                    <div className="w-20 h-20 bg-zinc-900 rounded-[2rem] flex items-center justify-center mx-auto border border-zinc-800">
                      <Layout className="w-10 h-10 text-emerald-500" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold">Funnel Architect</h3>
                      <p className="text-zinc-500 max-w-md mx-auto">Let the AI design a high-converting one-page funnel specifically for your campaign goal.</p>
                    </div>
                    <button 
                      onClick={handleGenerateFunnel}
                      disabled={isGenerating}
                      className="px-8 py-4 bg-emerald-500 text-black rounded-2xl font-bold hover:bg-emerald-400 disabled:opacity-50 transition-all flex items-center gap-2 mx-auto"
                    >
                      {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
                      Architect Funnel
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                      <div className="bg-black border border-zinc-800 rounded-[2rem] overflow-hidden">
                        <div className="p-4 bg-zinc-900 border-bottom border-zinc-800 flex items-center justify-between">
                          <div className="flex gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-red-500/50" />
                            <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                            <div className="w-3 h-3 rounded-full bg-green-500/50" />
                          </div>
                          <div className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Funnel Preview</div>
                          <ExternalLink className="w-3 h-3 text-zinc-600" />
                        </div>
                        <div className="p-12 space-y-12 bg-white text-black min-h-[600px]">
                          <div className="space-y-6 text-center">
                            <h1 className="text-5xl font-black tracking-tighter leading-none">{landingPage.headline}</h1>
                            <p className="text-xl text-zinc-600 max-w-2xl mx-auto">{landingPage.subheadline}</p>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-8">
                            {landingPage.benefits.map((benefit: any, i: number) => (
                              <div key={i} className="space-y-2">
                                <div className="font-bold text-emerald-600 uppercase tracking-widest text-[10px]">{benefit.title}</div>
                                <p className="text-sm text-zinc-500">{benefit.text}</p>
                              </div>
                            ))}
                          </div>

                          <div className="p-8 bg-zinc-50 rounded-3xl border border-zinc-100 space-y-4">
                            <div className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Case Study</div>
                            <h3 className="text-2xl font-bold">{landingPage.caseStudy.title}</h3>
                            <div className="text-4xl font-black text-emerald-600">{landingPage.caseStudy.results}</div>
                            <p className="text-zinc-600">{landingPage.caseStudy.description}</p>
                          </div>

                          <div className="text-center pt-8">
                            <button className="px-12 py-6 bg-emerald-600 text-white rounded-full font-black text-xl hover:scale-105 transition-transform shadow-2xl shadow-emerald-600/20">
                              {landingPage.leadMagnet.cta}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="bg-zinc-900/50 border border-zinc-800 rounded-[2rem] p-8 space-y-6">
                        <h3 className="font-bold flex items-center gap-2">
                          <Palette className="w-4 h-4 text-emerald-500" />
                          Design DNA
                        </h3>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Color Palette</div>
                            <div className="flex gap-2">
                              {landingPage.design.colors.map((color: string, i: number) => (
                                <div key={i} className="w-8 h-8 rounded-lg border border-zinc-800" style={{ backgroundColor: color }} title={color} />
                              ))}
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Typography</div>
                            <div className="text-sm font-medium">{landingPage.design.typography}</div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-zinc-900/50 border border-zinc-800 rounded-[2rem] p-8 space-y-6">
                        <h3 className="font-bold flex items-center gap-2">
                          <MousePointer2 className="w-4 h-4 text-emerald-500" />
                          UX Layout
                        </h3>
                        <div className="space-y-2">
                          {landingPage.design.layout.map((step: string, i: number) => (
                            <div key={i} className="flex items-center gap-3 text-xs text-zinc-400">
                              <div className="w-1 h-1 rounded-full bg-emerald-500" />
                              {step}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {activeSubTab === 'schema' && (
              <motion.div 
                key="schema"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                {!adSchema ? (
                  <div className="bg-black border border-zinc-800 rounded-[2rem] p-12 text-center space-y-8">
                    <div className="w-20 h-20 bg-zinc-900 rounded-[2rem] flex items-center justify-center mx-auto border border-zinc-800">
                      <Code className="w-10 h-10 text-emerald-500" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold">Ad Architect</h3>
                      <p className="text-zinc-500 max-w-md mx-auto">Generate technical JSON schemas for programmatic deployment across Facebook, Google, and LinkedIn.</p>
                    </div>
                    <button 
                      onClick={handleGenerateSchema}
                      disabled={isGenerating}
                      className="px-8 py-4 bg-emerald-500 text-black rounded-2xl font-bold hover:bg-emerald-400 disabled:opacity-50 transition-all flex items-center gap-2 mx-auto"
                    >
                      {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                      Generate Deployment Schema
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2">
                      <div className="bg-black border border-zinc-800 rounded-[2rem] overflow-hidden">
                        <div className="p-4 bg-zinc-900 border-bottom border-zinc-800 flex items-center justify-between">
                          <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">JSON Output</div>
                          <button className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-1">
                            <Copy className="w-3 h-3" />
                            Copy JSON
                          </button>
                        </div>
                        <pre className="p-8 text-xs font-mono text-emerald-500/80 overflow-x-auto leading-relaxed">
                          {JSON.stringify(adSchema, null, 2)}
                        </pre>
                      </div>
                    </div>

                    <div className="space-y-6">
                      {adSchema.platforms.map((platform: any, i: number) => (
                        <div key={i} className="bg-zinc-900/50 border border-zinc-800 rounded-[2rem] p-8 space-y-4">
                          <div className="flex items-center justify-between">
                            <h3 className="font-bold">{platform.name}</h3>
                            <div className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 text-[8px] font-bold rounded-full uppercase tracking-widest">
                              {platform.format}
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Headline</div>
                            <div className="text-xs text-zinc-300">{platform.headline}</div>
                          </div>
                          <div className="space-y-2">
                            <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">CTA</div>
                            <div className="text-xs font-bold text-emerald-500">{platform.cta}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
