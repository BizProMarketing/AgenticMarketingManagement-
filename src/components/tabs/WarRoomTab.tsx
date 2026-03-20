import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, Users, Zap, DollarSign, TrendingUp, 
  ArrowUpRight, Brain, Cpu, Network, ShieldCheck, 
  Terminal, MessageSquare, Loader2, History, CheckCircle2, Lightbulb 
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';

interface WarRoomTabProps {
  selectedCampaign: any;
  warRoomData?: any[];
  isLiveActive?: boolean;
  setIsLiveActive?: (b: boolean) => void;
  generatePostMortem?: () => Promise<void>;
  postMortem?: any;
}

const AGENT_THOUGHTS = [
  "Analyzing traffic spikes in the APAC region...",
  "Optimizing ad bidding for high-intent keywords...",
  "Detected shift in consumer sentiment for 'sustainability'...",
  "Growth Hacker agent suggesting A/B test on headline #4...",
  "Brand Guardian flagged potential tone inconsistency in email draft...",
  "Data Analyst predicting 12% increase in conversion if budget shifts to SEO...",
  "Scanning competitor ad spend patterns...",
  "UGC agent identified high-performing creator for niche 'SaaS founders'...",
  "Funnel Architect adjusting lead magnet delivery speed...",
  "System health: All agents operating at peak efficiency."
];

export const WarRoomTab: React.FC<WarRoomTabProps> = ({ 
  selectedCampaign, 
  warRoomData,
  isLiveActive,
  setIsLiveActive,
  generatePostMortem,
  postMortem
}) => {
  const [data, setData] = useState<any[]>([]);
  const [thoughts, setThoughts] = useState<{ id: number, text: string, time: string }[]>([]);
  const [metrics, setMetrics] = useState({ traffic: 0, conversions: 0, revenue: 0, activeUsers: 0 });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handlePostMortem = async () => {
    if (generatePostMortem) {
      setIsAnalyzing(true);
      await generatePostMortem();
      setIsAnalyzing(false);
    }
  };

  // Use warRoomData from props if available, otherwise use internal simulation
  useEffect(() => {
    if (warRoomData && warRoomData.length > 0) {
      const latest = warRoomData[warRoomData.length - 1];
      setMetrics(latest);
      setData(warRoomData);
    }
  }, [warRoomData]);

  useEffect(() => {
    // Only run internal simulation if warRoomData is not provided
    if (warRoomData) return;

    const interval = setInterval(() => {
      const newMetric = {
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        traffic: Math.floor(Math.random() * 500) + 100,
        conversions: Math.floor(Math.random() * 50) + 10,
        revenue: Math.floor(Math.random() * 5000) + 1000,
        activeUsers: Math.floor(Math.random() * 100) + 20
      };

      setMetrics(newMetric);
      setData(prev => [...prev.slice(-19), newMetric]);
    }, 3000);

    return () => clearInterval(interval);
  }, [warRoomData]);

  // Always run thought simulation
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        const newThought = {
          id: Date.now(),
          text: AGENT_THOUGHTS[Math.floor(Math.random() * AGENT_THOUGHTS.length)],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setThoughts(prev => [...prev.slice(-9), newThought]);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [thoughts]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          {/* Real-time Chart */}
          <div className="bg-zinc-900/30 border border-zinc-800/50 p-8 rounded-3xl space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl">
                  <Activity className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Live Performance Stream</h2>
                  <p className="text-sm text-zinc-500">Real-time traffic and conversion telemetry.</p>
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full text-[10px] font-bold uppercase tracking-widest animate-pulse">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                Live Feed
              </div>
            </div>

            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#18181b" vertical={false} />
                  <XAxis dataKey="timestamp" hide />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '12px' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="traffic" 
                    stroke="#10b981" 
                    fillOpacity={1} 
                    fill="url(#colorTraffic)" 
                    strokeWidth={2}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-4 gap-4">
              {[
                { label: 'Traffic', value: metrics.traffic, icon: Activity, color: 'emerald' },
                { label: 'Conversions', value: metrics.conversions, icon: Zap, color: 'blue' },
                { label: 'Revenue', value: `$${metrics.revenue}`, icon: DollarSign, color: 'purple' },
                { label: 'Active', value: metrics.activeUsers, icon: Users, color: 'orange' }
              ].map((stat) => (
                <div key={stat.label} className="p-4 bg-black/50 border border-zinc-800 rounded-2xl space-y-1">
                  <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{stat.label}</div>
                  <div className="text-lg font-bold">{stat.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Performance Audit & Agent Thought Stream */}
        <div className="lg:col-span-1 flex flex-col h-full space-y-6">
          <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-3xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm uppercase tracking-widest flex items-center gap-2">
                <History className="w-4 h-4 text-emerald-500" />
                Performance Audit
              </h3>
              <button 
                onClick={handlePostMortem}
                disabled={isAnalyzing}
                className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest hover:underline disabled:opacity-50"
              >
                {isAnalyzing ? 'Analyzing...' : 'Run Post-Mortem'}
              </button>
            </div>
            
            {postMortem ? (
              <div className="space-y-4 max-h-[200px] overflow-y-auto scrollbar-hide">
                <div className="space-y-2">
                  <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Key Wins</div>
                  {postMortem.wins.map((win: string, i: number) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-zinc-400">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500 mt-0.5" />
                      {win}
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Lessons Learned</div>
                  {postMortem.lessons.map((lesson: string, i: number) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-zinc-400">
                      <Lightbulb className="w-3 h-3 text-emerald-500 mt-0.5" />
                      {lesson}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-6 bg-black/50 border border-zinc-800 rounded-2xl text-center space-y-3">
                <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center mx-auto border border-zinc-800">
                  <History className="w-5 h-5 text-zinc-700" />
                </div>
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest">No audit data available</p>
              </div>
            )}
          </div>

          <div className="flex-1 bg-zinc-900/30 border border-zinc-800/50 rounded-3xl flex flex-col overflow-hidden">
            <div className="p-6 border-bottom border-zinc-800/50 flex items-center gap-3">
              <Terminal className="w-5 h-5 text-emerald-500" />
              <h3 className="font-bold text-sm uppercase tracking-widest">Agent Thoughts</h3>
            </div>
            
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide"
            >
              <AnimatePresence initial={false}>
                {thoughts.map((thought) => (
                  <motion.div
                    key={thought.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10px] text-zinc-500">
                      <span className="font-mono text-emerald-500/50">SYSTEM_LOG</span>
                      <span>{thought.time}</span>
                    </div>
                    <div className="p-3 bg-black/50 border border-zinc-800/50 rounded-xl text-xs text-zinc-300 leading-relaxed font-mono">
                      {thought.text}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {thoughts.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-20">
                  <Loader2 className="w-8 h-8 animate-spin" />
                  <div className="text-[10px] uppercase tracking-widest">Initializing Feed...</div>
                </div>
              )}
            </div>

            <div className="p-4 bg-black/20 border-t border-zinc-800/50">
              <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                UPDATING_MODELS...
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
